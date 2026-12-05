import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { RestaurantsAdminService } from './restaurants-admin.service.js';

describe('RestaurantsAdminService', () => {
  let service: RestaurantsAdminService;
  let prisma: {
    restaurant: {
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
      restaurant: {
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
        RestaurantsAdminService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<RestaurantsAdminService>(RestaurantsAdminService);
  });

  it('rejects creating a restaurant for a nonexistent cityId', async () => {
    prisma.city.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        slug: 'new-place',
        nameEn: 'New Place',
        cityId: 999,
        latitude: 39.5,
        longitude: 46.3,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents creating a restaurant with a duplicate slug', async () => {
    prisma.city.findUnique.mockResolvedValue({ id: 2 });
    prisma.restaurant.findUnique.mockResolvedValue({ id: 1 });

    await expect(
      service.create({
        slug: 'takri-goris',
        nameEn: 'Takri Restaurant',
        cityId: 2,
        latitude: 39.5094,
        longitude: 46.3389,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('normalizes cuisine/dietary/tag tokens when creating a restaurant', async () => {
    prisma.city.findUnique.mockResolvedValue({ id: 2 });
    prisma.restaurant.findUnique.mockResolvedValue(null);
    prisma.restaurant.create.mockResolvedValue({ id: 10, slug: 'test-bistro' });

    await service.create({
      slug: 'test-bistro',
      nameEn: 'Test Bistro',
      cityId: 2,
      latitude: 39.5,
      longitude: 46.3,
      cuisines: [' Armenian ', 'armenian', 'Grill'],
      dietaryOptions: ['Vegetarian', 'VEGAN'],
      tags: [' WiFi ', 'Outdoor-Seating'],
    });

    expect(prisma.restaurant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          cuisines: ['armenian', 'grill'],
          dietaryOptions: ['vegetarian', 'vegan'],
          tags: ['wifi', 'outdoor-seating'],
        }),
      }),
    );
  });

  it('throws NotFoundException when finding missing restaurant by id', async () => {
    prisma.restaurant.findUnique.mockResolvedValue(null);

    await expect(service.findById(404)).rejects.toThrow(NotFoundException);
  });
});
