import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { HotelsAdminService } from './hotels-admin.service.js';

describe('HotelsAdminService', () => {
  let service: HotelsAdminService;
  let prisma: {
    hotel: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
    city: {
      findUnique: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      hotel: {
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      city: {
        findUnique: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelsAdminService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<HotelsAdminService>(HotelsAdminService);
  });

  it('rejects creating a hotel for a nonexistent cityId', async () => {
    prisma.city.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        slug: 'new-hotel',
        name: 'New Hotel',
        address: '1 Main St',
        cityId: 999,
        priceFrom: 50,
        priceTo: 80,
        score: 8.8,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects creating a hotel when priceTo < priceFrom', async () => {
    prisma.city.findUnique.mockResolvedValue({ id: 1 });

    await expect(
      service.create({
        slug: 'bad-price-hotel',
        name: 'Bad Price Hotel',
        address: '1 Main St',
        cityId: 1,
        priceFrom: 120,
        priceTo: 80,
        score: 8.8,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents creating a hotel with a duplicate slug', async () => {
    prisma.city.findUnique.mockResolvedValue({ id: 1 });
    prisma.hotel.findUnique.mockResolvedValue({ id: 1 });

    await expect(
      service.create({
        slug: 'syunik-hotel-kapan',
        name: 'Syunik Hotel Kapan',
        address: '1A Aram Manukyan St',
        cityId: 1,
        priceFrom: 60,
        priceTo: 95,
        score: 9.3,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('normalizes tags when creating a hotel', async () => {
    prisma.city.findUnique.mockResolvedValue({ id: 1 });
    prisma.hotel.findUnique.mockResolvedValue(null);
    prisma.hotel.create.mockResolvedValue({ id: 10, slug: 'test-lodge' });

    await service.create({
      slug: 'test-lodge',
      name: 'Test Lodge',
      address: '10 Forest Rd',
      cityId: 1,
      priceFrom: 50,
      priceTo: 90,
      score: 9.0,
      tags: [' Mountain-View ', 'mountain-view', 'WiFi'],
    });

    expect(prisma.hotel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Test Lodge',
          tags: ['mountain-view', 'wifi'],
        }),
      }),
    );
  });

  it('throws NotFoundException when finding missing hotel by id', async () => {
    prisma.hotel.findUnique.mockResolvedValue(null);

    await expect(service.findById(404)).rejects.toThrow(NotFoundException);
  });
});
