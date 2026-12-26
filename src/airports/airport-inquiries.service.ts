import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InquiryStatus, type Prisma } from '@prisma/client';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { rethrowAirportPrismaError } from './airport-prisma.util.js';
import type { CreateAirportInquiryDto } from './dto/create-airport-inquiry.dto.js';
import type {
  QueryAirportInquiriesDto,
  UpdateAirportInquiryDto,
} from './dto/airport-inquiry-admin.dto.js';
import {
  countUrls,
  inquiryReference,
  isTravelDateAllowed,
} from './inquiry.util.js';

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const CONSENT_LINE =
  "Sent through the Syunik Dreams app with the traveler's consent";

type InquiryMailRow = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  travelDate: Date | null;
  passengers: number | null;
  language: string;
  source: string;
  consentToShare: boolean;
  status: InquiryStatus;
};

type AirportMailTarget = {
  nameEn: string;
  email: string | null;
};

@Injectable()
export class AirportInquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async create(slug: string, dto: CreateAirportInquiryDto) {
    if (dto.website?.trim()) {
      return { ok: true as const };
    }

    const email = dto.email?.trim().toLowerCase() || null;
    const phone = dto.phone?.trim() || null;
    const message = dto.message.trim();
    if (!email && !phone) {
      throw new BadRequestException('Either email or phone is required');
    }
    if (dto.travelDate && !isTravelDateAllowed(dto.travelDate)) {
      throw new BadRequestException(
        'travelDate must be today or at most one year ahead',
      );
    }

    const airport = await this.findPublishedAirport(slug);
    const since = new Date(Date.now() - DUPLICATE_WINDOW_MS);
    let existing: { id: number } | null;
    try {
      existing = await this.prisma.airportInquiry.findFirst({
        where: {
          airportId: airport.id,
          message,
          createdAt: { gte: since },
          OR: [
            ...(email ? [{ email }] : []),
            ...(phone ? [{ phone }] : []),
          ],
        },
        orderBy: { createdAt: 'desc' },
        select: { id: true },
      });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
    if (existing) {
      return { ok: true as const, reference: inquiryReference(existing.id) };
    }

    const consentToShare = dto.consentToShare ?? false;
    const data: Prisma.AirportInquiryUncheckedCreateInput = {
      airportId: airport.id,
      name: dto.name.trim(),
      email,
      phone,
      message,
      travelDate: dto.travelDate ? new Date(dto.travelDate) : null,
      passengers: dto.passengers ?? null,
      language: dto.language ?? 'en',
      source: dto.source ?? 'APP',
      travelerPublicId: dto.travelerPublicId ?? null,
      consentToShare,
      consentAt: consentToShare ? new Date() : null,
      status: countUrls(message) > 3 ? InquiryStatus.SPAM : InquiryStatus.NEW,
    };

    let created: InquiryMailRow;
    try {
      created = await this.prisma.airportInquiry.create({ data });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }

    if (created.status === InquiryStatus.SPAM) {
      return { ok: true as const };
    }

    const reference = inquiryReference(created.id);
    if (this.mail.canSendInquiry()) {
      void this.notify(created, airport).catch(() => undefined);
    }
    return { ok: true as const, reference };
  }

  async list(q: QueryAirportInquiriesDto) {
    const page = q.page ?? 1;
    const limit = Math.min(q.limit ?? 20, 100);
    const where = this.buildWhere(q);
    try {
      const [items, total] = await Promise.all([
        this.prisma.airportInquiry.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip: (page - 1) * limit,
          take: limit,
          include: {
            airport: { select: { id: true, slug: true, nameEn: true, email: true } },
          },
        }),
        this.prisma.airportInquiry.count({ where }),
      ]);
      return { items, total, page, limit };
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
  }

  async getById(id: number) {
    let inquiry;
    try {
      inquiry = await this.prisma.airportInquiry.findUnique({
        where: { id },
        include: {
          airport: { select: { id: true, slug: true, nameEn: true, email: true } },
        },
      });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
    if (!inquiry) {
      throw new NotFoundException('Airport inquiry not found');
    }
    return inquiry;
  }

  async update(id: number, dto: UpdateAirportInquiryDto) {
    try {
      return await this.prisma.airportInquiry.update({
        where: { id },
        data: {
          ...(dto.status !== undefined && { status: dto.status }),
          ...(dto.adminNote !== undefined && { adminNote: dto.adminNote }),
        },
      });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.airportInquiry.delete({ where: { id } });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
    return { ok: true, id };
  }

  async resendTeamEmail(id: number) {
    if (!this.mail.canSendInquiry() || this.notifyRecipients().length === 0) {
      throw new BadRequestException('Mail provider is not configured');
    }
    const inquiry = await this.getById(id);
    const result = await this.mail.sendMail({
      to: this.notifyRecipients(),
      replyTo: inquiry.email ?? undefined,
      subject: this.subject(inquiry.id),
      text: this.body(inquiry, inquiry.airport),
    });
    try {
      await this.prisma.airportInquiry.update({
        where: { id },
        data: { teamNotified: result.ok },
      });
    } catch (err) {
      rethrowAirportPrismaError(
        err,
        'Airport inquiry not found',
        'Airport inquiry already exists',
      );
    }
    return { ok: result.ok };
  }

  private async findPublishedAirport(slug: string) {
    let airport;
    try {
      airport = await this.prisma.airport.findUnique({
        where: { slug: slug.trim() },
      });
    } catch (err) {
      rethrowAirportPrismaError(err, 'Airport not found', 'Airport already exists');
    }
    if (!airport || !airport.published) {
      throw new NotFoundException('Airport not found');
    }
    return airport;
  }

  private buildWhere(q: QueryAirportInquiriesDto): Prisma.AirportInquiryWhereInput {
    return {
      ...(q.status && { status: q.status }),
      ...(q.airportId && { airportId: q.airportId }),
      ...(q.q && {
        OR: [
          { name: { contains: q.q, mode: 'insensitive' } },
          { email: { contains: q.q, mode: 'insensitive' } },
          { phone: { contains: q.q, mode: 'insensitive' } },
          { message: { contains: q.q, mode: 'insensitive' } },
        ],
      }),
      ...((q.from || q.to) && {
        createdAt: {
          ...(q.from && { gte: new Date(q.from) }),
          ...(q.to && { lte: new Date(q.to) }),
        },
      }),
    };
  }

  private notifyRecipients(): string[] {
    return (process.env.AIRPORT_NOTIFY_EMAIL ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
  }

  private forwardEnabled(): boolean {
    return process.env.AIRPORT_FORWARD_ENABLED?.trim() === 'true';
  }

  private subject(id: number): string {
    return `[Syunik Dreams] Flight inquiry ${inquiryReference(id)}`;
  }

  private body(inquiry: InquiryMailRow, airport: AirportMailTarget): string {
    const travelDate = inquiry.travelDate
      ? inquiry.travelDate.toISOString().slice(0, 10)
      : '';
    return [
      `Reference: ${inquiryReference(inquiry.id)}`,
      `Airport: ${airport.nameEn}`,
      `Travel date: ${travelDate}`,
      `Passengers: ${inquiry.passengers ?? ''}`,
      `Language: ${inquiry.language}`,
      `Source: ${inquiry.source}`,
      `Name: ${inquiry.name}`,
      `Phone: ${inquiry.phone ?? ''}`,
      `Email: ${inquiry.email ?? ''}`,
      'Message:',
      inquiry.message,
    ].join('\n');
  }

  private async notify(inquiry: InquiryMailRow, airport: AirportMailTarget) {
    try {
      const recipients = this.notifyRecipients();
      if (recipients.length > 0) {
        const team = await this.mail.sendMail({
          to: recipients,
          replyTo: inquiry.email ?? undefined,
          subject: this.subject(inquiry.id),
          text: this.body(inquiry, airport),
        });
        await this.prisma.airportInquiry.update({
          where: { id: inquiry.id },
          data: { teamNotified: team.ok },
        });
      }

      const airportEmail = airport.email?.trim() ?? '';
      if (inquiry.consentToShare && this.forwardEnabled() && airportEmail) {
        const forwarded = await this.mail.sendMail({
          to: [airportEmail],
          replyTo: inquiry.email ?? undefined,
          subject: this.subject(inquiry.id),
          text: `${this.body(inquiry, airport)}\n${CONSENT_LINE}`,
        });
        if (forwarded.ok) {
          await this.prisma.airportInquiry.update({
            where: { id: inquiry.id },
            data: {
              forwardedToAirport: true,
              status: InquiryStatus.FORWARDED,
            },
          });
        }
      }
    } catch {
      return;
    }
  }
}
