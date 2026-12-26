import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { ContactSettingsService } from './contact-settings.service.js';
import { CreateSocialLinkDto } from './dto/contact-settings.dto.js';

describe('ContactSettingsService', () => {
  let service: ContactSettingsService;
  let prisma: {
    $transaction: ReturnType<typeof vi.fn>;
    siteSetting: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
    workingHours: {
      findMany: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
    socialLink: {
      findMany: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(prisma)),
      siteSetting: {
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
      workingHours: {
        findMany: vi.fn().mockResolvedValue([]),
        upsert: vi.fn(),
      },
      socialLink: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContactSettingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ContactSettingsService>(ContactSettingsService);
  });

  it('rejects duplicate dayOfWeek in working hours', async () => {
    await expect(
      service.replaceWorkingHours({
        days: [
          { dayOfWeek: 1, opensAt: '09:00', closesAt: '18:00', closed: false },
          { dayOfWeek: 1, opensAt: '10:00', closesAt: '17:00', closed: false },
        ],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects closed days that specify times and open days missing times or opensAt >= closesAt', async () => {
    await expect(
      service.replaceWorkingHours({
        days: [{ dayOfWeek: 7, opensAt: '09:00', closesAt: null, closed: true }],
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.replaceWorkingHours({
        days: [{ dayOfWeek: 1, opensAt: '09:00', closed: false }],
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.replaceWorkingHours({
        days: [{ dayOfWeek: 1, opensAt: '18:00', closesAt: '09:00', closed: false }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('updates only the given working hours days inside a transaction', async () => {
    prisma.workingHours.findMany.mockResolvedValueOnce([
      { id: 1, dayOfWeek: 1, opensAt: '09:00', closesAt: '18:00', closed: false },
      { id: 7, dayOfWeek: 7, opensAt: null, closesAt: null, closed: true },
    ]);

    const res = await service.replaceWorkingHours({
      days: [
        { dayOfWeek: 1, opensAt: '09:00', closesAt: '18:00', closed: false },
        { dayOfWeek: 7, closed: true },
      ],
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.workingHours.upsert).toHaveBeenCalledTimes(2);
    expect(res).toHaveLength(2);
  });

  it('maps Prisma P2002 to ConflictException and P2025 to NotFoundException for social links', async () => {
    prisma.socialLink.create.mockRejectedValueOnce({ code: 'P2002' });
    await expect(
      service.createSocialLink({
        platform: 'INSTAGRAM',
        url: 'https://example.com/zz-test',
      }),
    ).rejects.toThrow(ConflictException);

    prisma.socialLink.delete.mockRejectedValueOnce({ code: 'P2025' });
    await expect(service.deleteSocialLink(999)).rejects.toThrow(NotFoundException);
  });

  it('rejects non-https social link URLs at DTO validation level', async () => {
    const dto = plainToInstance(CreateSocialLinkDto, {
      platform: 'INSTAGRAM',
      url: 'http://example.com/insecure',
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
