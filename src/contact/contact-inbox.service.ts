import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { rethrowContactPrismaError } from './contact-prisma.util.js';
import {
  CONTACT_STATUSES,
  CONTACT_TOPICS,
  type ContactStatusValue,
  type ContactTopicValue,
  type QueryInboxMessagesDto,
  type UpdateInboxMessageDto,
} from './dto/contact-inbox.dto.js';

@Injectable()
export class ContactInboxService {
  constructor(private readonly prisma: PrismaService) {}

  buildWhere(q: QueryInboxMessagesDto): Prisma.ContactMessageWhereInput {
    const createdAtFilter: Prisma.DateTimeFilter = {
      ...(q.from && { gte: new Date(q.from) }),
      ...(q.to && { lte: new Date(q.to) }),
    };

    return {
      ...(q.status && { status: q.status }),
      ...(q.topic && { topic: q.topic }),
      ...(q.source && { source: q.source }),
      ...(q.q && {
        OR: [
          { name: { contains: q.q, mode: 'insensitive' } },
          { email: { contains: q.q, mode: 'insensitive' } },
          { subject: { contains: q.q, mode: 'insensitive' } },
          { message: { contains: q.q, mode: 'insensitive' } },
        ],
      }),
      ...((q.from || q.to) && { createdAt: createdAtFilter }),
    };
  }

  async listMessages(q: QueryInboxMessagesDto) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const skip = (page - 1) * limit;
    const where = this.buildWhere(q);

    try {
      const [items, total] = await Promise.all([
        this.prisma.contactMessage.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip,
          take: limit,
        }),
        this.prisma.contactMessage.count({ where }),
      ]);

      return { items, total, page, limit };
    } catch (err) {
      rethrowContactPrismaError(err);
    }
  }

  async getMessage(id: number) {
    let message;
    try {
      message = await this.prisma.contactMessage.findUnique({ where: { id } });
    } catch (err) {
      rethrowContactPrismaError(err);
    }
    if (!message) {
      throw new NotFoundException('Contact message not found');
    }
    return message;
  }

  async updateMessage(id: number, dto: UpdateInboxMessageDto) {
    const data: Prisma.ContactMessageUpdateInput = {
      ...(dto.status !== undefined && {
        status: dto.status,
        handled: dto.status === 'RESOLVED' || dto.status === 'SPAM',
      }),
      ...(dto.adminNote !== undefined && { adminNote: dto.adminNote }),
    };

    try {
      return await this.prisma.contactMessage.update({
        where: { id },
        data,
      });
    } catch (err) {
      rethrowContactPrismaError(err, 'Contact message not found');
    }
  }

  async deleteMessage(id: number) {
    try {
      await this.prisma.contactMessage.delete({ where: { id } });
      return { ok: true, id };
    } catch (err) {
      rethrowContactPrismaError(err, 'Contact message not found');
    }
  }

  async getStats() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    try {
      const [total, statusGroups, topicGroups, last7Days] = await Promise.all([
        this.prisma.contactMessage.count(),
        this.prisma.contactMessage.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        this.prisma.contactMessage.groupBy({
          by: ['topic'],
          _count: { _all: true },
        }),
        this.prisma.contactMessage.count({
          where: { createdAt: { gte: sevenDaysAgo } },
        }),
      ]);

      const byStatus = Object.fromEntries(
        CONTACT_STATUSES.map((s) => [s, 0]),
      ) as Record<ContactStatusValue, number>;
      for (const row of statusGroups) {
        byStatus[row.status as ContactStatusValue] = row._count._all;
      }

      const byTopic = Object.fromEntries(
        CONTACT_TOPICS.map((t) => [t, 0]),
      ) as Record<ContactTopicValue, number>;
      for (const row of topicGroups) {
        byTopic[row.topic as ContactTopicValue] = row._count._all;
      }

      return {
        total,
        byStatus,
        byTopic,
        last7Days,
        unresolved: byStatus.NEW + byStatus.IN_PROGRESS,
      };
    } catch (err) {
      rethrowContactPrismaError(err);
    }
  }
}
