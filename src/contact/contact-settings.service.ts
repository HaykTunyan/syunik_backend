import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { rethrowContactPrismaError } from './contact-prisma.util.js';
import type {
  CreateSocialLinkDto,
  UpdateContactInfoDto,
  UpdateSocialLinkDto,
  UpdateWorkingHoursDto,
} from './dto/contact-settings.dto.js';

const INFO_KEYS = ['contact.email', 'contact.phone', 'contact.address'] as const;

@Injectable()
export class ContactSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getInfo() {
    try {
      const [settings, workingHours, socialLinks] = await Promise.all([
        this.prisma.siteSetting.findMany({
          where: { key: { in: [...INFO_KEYS] } },
        }),
        this.prisma.workingHours.findMany({
          orderBy: { dayOfWeek: 'asc' },
        }),
        this.prisma.socialLink.findMany({
          orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
        }),
      ]);

      const byKey = new Map(settings.map((s) => [s.key, s]));

      return {
        emailEn: byKey.get('contact.email')?.valueEn ?? null,
        emailHy: byKey.get('contact.email')?.valueHy ?? null,
        phoneEn: byKey.get('contact.phone')?.valueEn ?? null,
        phoneHy: byKey.get('contact.phone')?.valueHy ?? null,
        addressEn: byKey.get('contact.address')?.valueEn ?? null,
        addressHy: byKey.get('contact.address')?.valueHy ?? null,
        workingHours,
        socialLinks,
      };
    } catch (err) {
      rethrowContactPrismaError(err);
    }
  }

  async updateInfo(dto: UpdateContactInfoDto) {
    try {
      if (dto.emailEn !== undefined) {
        await this.prisma.siteSetting.upsert({
          where: { key: 'contact.email' },
          update: { valueEn: dto.emailEn, isPublic: true },
          create: {
            key: 'contact.email',
            valueEn: dto.emailEn,
            isPublic: true,
          },
        });
      }

      if (dto.phoneEn !== undefined) {
        await this.prisma.siteSetting.upsert({
          where: { key: 'contact.phone' },
          update: { valueEn: dto.phoneEn, isPublic: true },
          create: {
            key: 'contact.phone',
            valueEn: dto.phoneEn,
            isPublic: true,
          },
        });
      }

      if (dto.addressEn !== undefined || dto.addressHy !== undefined) {
        const existingAddress = await this.prisma.siteSetting.findUnique({
          where: { key: 'contact.address' },
        });
        if (!existingAddress && dto.addressEn === undefined) {
          throw new BadRequestException(
            'addressEn is required when contact.address does not exist yet',
          );
        }

        await this.prisma.siteSetting.upsert({
          where: { key: 'contact.address' },
          update: {
            ...(dto.addressEn !== undefined && { valueEn: dto.addressEn }),
            ...(dto.addressHy !== undefined && { valueHy: dto.addressHy }),
            isPublic: true,
          },
          create: {
            key: 'contact.address',
            valueEn: dto.addressEn ?? existingAddress?.valueEn ?? '',
            valueHy: dto.addressHy ?? null,
            isPublic: true,
          },
        });
      }
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      rethrowContactPrismaError(err);
    }

    return this.getInfo();
  }

  validateWorkingHours(dto: UpdateWorkingHoursDto) {
    const seenDays = new Set<number>();

    for (const day of dto.days) {
      if (seenDays.has(day.dayOfWeek)) {
        throw new BadRequestException(
          `Duplicate dayOfWeek ${day.dayOfWeek} in working hours`,
        );
      }
      seenDays.add(day.dayOfWeek);

      if (day.closed) {
        if (day.opensAt != null || day.closesAt != null) {
          throw new BadRequestException(
            `Closed day ${day.dayOfWeek} must not specify opensAt or closesAt`,
          );
        }
      } else {
        if (!day.opensAt || !day.closesAt) {
          throw new BadRequestException(
            `Open day ${day.dayOfWeek} must specify both opensAt and closesAt`,
          );
        }
        if (day.opensAt >= day.closesAt) {
          throw new BadRequestException(
            `Open day ${day.dayOfWeek} must have opensAt < closesAt`,
          );
        }
      }
    }
  }

  async replaceWorkingHours(dto: UpdateWorkingHoursDto) {
    this.validateWorkingHours(dto);

    try {
      return await this.prisma.$transaction(async (tx) => {
        for (const day of dto.days) {
          await tx.workingHours.upsert({
            where: { dayOfWeek: day.dayOfWeek },
            update: {
              opensAt: day.closed ? null : day.opensAt!,
              closesAt: day.closed ? null : day.closesAt!,
              closed: day.closed,
            },
            create: {
              dayOfWeek: day.dayOfWeek,
              opensAt: day.closed ? null : day.opensAt!,
              closesAt: day.closed ? null : day.closesAt!,
              closed: day.closed,
            },
          });
        }

        return tx.workingHours.findMany({
          orderBy: { dayOfWeek: 'asc' },
        });
      });
    } catch (err) {
      rethrowContactPrismaError(err);
    }
  }

  async listSocialLinks() {
    try {
      return await this.prisma.socialLink.findMany({
        orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      });
    } catch (err) {
      rethrowContactPrismaError(err);
    }
  }

  async createSocialLink(dto: CreateSocialLinkDto) {
    try {
      return await this.prisma.socialLink.create({
        data: {
          platform: dto.platform,
          label: dto.label,
          url: dto.url,
          sortOrder: dto.sortOrder ?? 0,
          published: dto.published ?? true,
        },
      });
    } catch (err) {
      rethrowContactPrismaError(
        err,
        'Social link not found',
        'A social link with this platform and url already exists',
      );
    }
  }

  async updateSocialLink(id: number, dto: UpdateSocialLinkDto) {
    try {
      return await this.prisma.socialLink.update({
        where: { id },
        data: {
          ...(dto.platform !== undefined && { platform: dto.platform }),
          ...(dto.label !== undefined && { label: dto.label }),
          ...(dto.url !== undefined && { url: dto.url }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
          ...(dto.published !== undefined && { published: dto.published }),
        },
      });
    } catch (err) {
      rethrowContactPrismaError(
        err,
        'Social link not found',
        'A social link with this platform and url already exists',
      );
    }
  }

  async deleteSocialLink(id: number) {
    try {
      await this.prisma.socialLink.delete({ where: { id } });
      return { ok: true, id };
    } catch (err) {
      rethrowContactPrismaError(err, 'Social link not found');
    }
  }
}
