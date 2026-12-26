import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isEmail } from 'class-validator';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { rethrowAirportPrismaError } from './airport-prisma.util.js';
import type {
  CreateAirportDto,
  UpdateAirportDto,
} from './dto/airport-admin.dto.js';

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;
const SLUG = /^[a-z0-9-]+$/;

function assertSlug(slug: string) {
  if (!SLUG.test(slug)) {
    throw new BadRequestException('Invalid slug');
  }
}

function assertEmail(email?: string | null) {
  if (email == null || email === '') return;
  if (!isEmail(email)) {
    throw new BadRequestException('Invalid email');
  }
}

function assertDays(days: number[] | undefined, label: string) {
  if (days === undefined) return;
  const unique = new Set(days);
  if (
    unique.size !== days.length ||
    days.some((day) => !Number.isInteger(day) || day < 1 || day > 7)
  ) {
    throw new BadRequestException(
      `${label} must be unique integers from 1 to 7`,
    );
  }
}

function assertHours(opensAt?: string | null, closesAt?: string | null) {
  if (opensAt == null && closesAt == null) return;
  if (
    opensAt == null ||
    closesAt == null ||
    !HH_MM.test(opensAt) ||
    !HH_MM.test(closesAt)
  ) {
    throw new BadRequestException('opensAt and closesAt must both be set');
  }
  if (opensAt >= closesAt) {
    throw new BadRequestException('opensAt must be before closesAt');
  }
}

@Injectable()
export class AirportsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.airport.findMany({ orderBy: { id: 'asc' } });
  }

  async create(dto: CreateAirportDto) {
    assertSlug(dto.slug);
    assertEmail(dto.email);
    assertHours(dto.opensAt, dto.closesAt);
    assertDays(dto.openDays, 'openDays');
    assertDays(dto.flightDays, 'flightDays');
    if (dto.cityId !== undefined) {
      await this.ensureCity(dto.cityId);
    }

    const data: Prisma.AirportUncheckedCreateInput = {
      slug: dto.slug,
      nameEn: dto.nameEn,
      nameHy: dto.nameHy ?? null,
      cityId: dto.cityId ?? null,
      locationEn: dto.locationEn,
      locationHy: dto.locationHy ?? null,
      addressEn: dto.addressEn,
      addressHy: dto.addressHy ?? null,
      schedulingPhone: dto.schedulingPhone ?? null,
      email: dto.email ?? null,
      opensAt: dto.opensAt ?? null,
      closesAt: dto.closesAt ?? null,
      openDays: dto.openDays ?? [],
      hoursNoteEn: dto.hoursNoteEn ?? null,
      hoursNoteHy: dto.hoursNoteHy ?? null,
      flightsInfoEn: dto.flightsInfoEn ?? null,
      flightsInfoHy: dto.flightsInfoHy ?? null,
      flightDays: dto.flightDays ?? [],
      flightRoutes: dto.flightRoutes ?? [],
      contactPromptEn: dto.contactPromptEn ?? null,
      contactPromptHy: dto.contactPromptHy ?? null,
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
      images: dto.images ?? [],
      verified: dto.verified ?? false,
      lastVerifiedAt: dto.verified ? new Date() : null,
      published: dto.published ?? true,
    };

    try {
      return await this.prisma.airport.create({ data });
    } catch (err) {
      rethrowAirportPrismaError(err, 'Airport not found', 'Airport already exists');
    }
  }

  async update(id: number, dto: UpdateAirportDto) {
    const existing = await this.prisma.airport.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Airport not found');
    }
    if (dto.slug !== undefined) assertSlug(dto.slug);
    if (dto.email !== undefined) assertEmail(dto.email);
    assertHours(
      dto.opensAt !== undefined ? dto.opensAt : existing.opensAt,
      dto.closesAt !== undefined ? dto.closesAt : existing.closesAt,
    );
    assertDays(dto.openDays, 'openDays');
    assertDays(dto.flightDays, 'flightDays');
    if (dto.cityId !== undefined) {
      await this.ensureCity(dto.cityId);
    }

    const data: Prisma.AirportUncheckedUpdateInput = {
      ...(dto.slug !== undefined && { slug: dto.slug }),
      ...(dto.nameEn !== undefined && { nameEn: dto.nameEn }),
      ...(dto.nameHy !== undefined && { nameHy: dto.nameHy }),
      ...(dto.cityId !== undefined && { cityId: dto.cityId }),
      ...(dto.locationEn !== undefined && { locationEn: dto.locationEn }),
      ...(dto.locationHy !== undefined && { locationHy: dto.locationHy }),
      ...(dto.addressEn !== undefined && { addressEn: dto.addressEn }),
      ...(dto.addressHy !== undefined && { addressHy: dto.addressHy }),
      ...(dto.schedulingPhone !== undefined && { schedulingPhone: dto.schedulingPhone }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.opensAt !== undefined && { opensAt: dto.opensAt }),
      ...(dto.closesAt !== undefined && { closesAt: dto.closesAt }),
      ...(dto.openDays !== undefined && { openDays: dto.openDays }),
      ...(dto.hoursNoteEn !== undefined && { hoursNoteEn: dto.hoursNoteEn }),
      ...(dto.hoursNoteHy !== undefined && { hoursNoteHy: dto.hoursNoteHy }),
      ...(dto.flightsInfoEn !== undefined && { flightsInfoEn: dto.flightsInfoEn }),
      ...(dto.flightsInfoHy !== undefined && { flightsInfoHy: dto.flightsInfoHy }),
      ...(dto.flightDays !== undefined && { flightDays: dto.flightDays }),
      ...(dto.flightRoutes !== undefined && { flightRoutes: dto.flightRoutes }),
      ...(dto.contactPromptEn !== undefined && { contactPromptEn: dto.contactPromptEn }),
      ...(dto.contactPromptHy !== undefined && { contactPromptHy: dto.contactPromptHy }),
      ...(dto.latitude !== undefined && { latitude: dto.latitude }),
      ...(dto.longitude !== undefined && { longitude: dto.longitude }),
      ...(dto.images !== undefined && { images: dto.images }),
      ...(dto.published !== undefined && { published: dto.published }),
      ...(dto.verified !== undefined && {
        verified: dto.verified,
        lastVerifiedAt: dto.verified ? new Date() : null,
      }),
    };

    try {
      return await this.prisma.airport.update({ where: { id }, data });
    } catch (err) {
      rethrowAirportPrismaError(err, 'Airport not found', 'Airport already exists');
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.airport.delete({ where: { id } });
    } catch (err) {
      rethrowAirportPrismaError(err, 'Airport not found', 'Airport already exists');
    }
    return { ok: true, id };
  }

  private async ensureCity(cityId: number) {
    const city = await this.prisma.city.findUnique({
      where: { id: cityId },
      select: { id: true },
    });
    if (!city) {
      throw new BadRequestException('Unknown cityId');
    }
  }
}
