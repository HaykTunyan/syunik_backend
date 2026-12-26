import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { ContactInboxService } from './contact-inbox.service.js';
import { QueryInboxMessagesDto } from './dto/contact-inbox.dto.js';

describe('ContactInboxService', () => {
  let service: ContactInboxService;
  let prisma: {
    contactMessage: {
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
      groupBy: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      contactMessage: {
        findMany: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(0),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        groupBy: vi.fn().mockResolvedValue([]),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactInboxService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ContactInboxService>(ContactInboxService);
  });

  it('builds the expected where filter for listMessages', async () => {
    const q = Object.assign(new QueryInboxMessagesDto(), {
      status: 'NEW' as const,
      topic: 'SUPPORT' as const,
      source: 'APP' as const,
      q: 'tatev',
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.000Z',
      page: 2,
      limit: 10,
    });

    const result = await service.listMessages(q);

    expect(result).toEqual({ items: [], total: 0, page: 2, limit: 10 });
    expect(prisma.contactMessage.findMany).toHaveBeenCalledWith({
      where: {
        status: 'NEW',
        topic: 'SUPPORT',
        source: 'APP',
        OR: [
          { name: { contains: 'tatev', mode: 'insensitive' } },
          { email: { contains: 'tatev', mode: 'insensitive' } },
          { subject: { contains: 'tatev', mode: 'insensitive' } },
          { message: { contains: 'tatev', mode: 'insensitive' } },
        ],
        createdAt: {
          gte: new Date('2026-12-01T00:00:00.000Z'),
          lte: new Date('2026-12-31T23:59:59.000Z'),
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: 10,
      take: 10,
    });
  });

  it('syncs handled flag when updating status', async () => {
    prisma.contactMessage.update.mockResolvedValue({
      id: 1,
      status: 'RESOLVED',
      handled: true,
    });

    await service.updateMessage(1, { status: 'RESOLVED', adminNote: 'Done' });
    expect(prisma.contactMessage.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'RESOLVED', handled: true, adminNote: 'Done' },
    });

    await service.updateMessage(1, { status: 'SPAM' });
    expect(prisma.contactMessage.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'SPAM', handled: true },
    });

    await service.updateMessage(1, { status: 'IN_PROGRESS' });
    expect(prisma.contactMessage.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'IN_PROGRESS', handled: false },
    });
  });

  it('maps Prisma P2025 to NotFoundException on update and delete', async () => {
    prisma.contactMessage.update.mockRejectedValueOnce({ code: 'P2025' });
    await expect(
      service.updateMessage(999, { status: 'RESOLVED' }),
    ).rejects.toThrow(NotFoundException);

    prisma.contactMessage.delete.mockRejectedValueOnce({ code: 'P2025' });
    await expect(service.deleteMessage(999)).rejects.toThrow(NotFoundException);
  });

  it('returns complete stats shape with all statuses, topics, and unresolved count', async () => {
    prisma.contactMessage.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(4);
    prisma.contactMessage.groupBy
      .mockResolvedValueOnce([
        { status: 'NEW', _count: { _all: 3 } },
        { status: 'IN_PROGRESS', _count: { _all: 2 } },
        { status: 'RESOLVED', _count: { _all: 4 } },
        { status: 'SPAM', _count: { _all: 1 } },
      ])
      .mockResolvedValueOnce([
        { topic: 'QUESTION', _count: { _all: 5 } },
        { topic: 'SUPPORT', _count: { _all: 5 } },
      ]);

    const stats = await service.getStats();

    expect(stats).toEqual({
      total: 10,
      byStatus: {
        NEW: 3,
        IN_PROGRESS: 2,
        RESOLVED: 4,
        SPAM: 1,
      },
      byTopic: {
        QUESTION: 5,
        SUGGESTION: 0,
        PARTNERSHIP: 0,
        SUPPORT: 5,
        OTHER: 0,
      },
      last7Days: 4,
      unresolved: 5,
    });
  });
});
