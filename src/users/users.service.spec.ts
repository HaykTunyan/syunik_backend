import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { TRAVELER_JWT_SERVICE } from './traveler-jwt.js';
import { UsersService } from './users.service.js';

const mockTraveler = {
  id: 1,
  clientId: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Aram',
  avatarUrl: null,
  bio: null,
  homeCity: 'goris',
  preferredLang: 'en',
  preferredPace: 'BALANCED',
  preferredInterests: ['HISTORY', 'NATURE'],
  dietaryPreferences: ['vegetarian'],
  budgetLevel: 2,
  notificationsEnabled: true,
  marketingOptIn: false,
  distanceUnit: 'km',
  lastActiveAt: new Date('2026-12-06T12:00:00Z'),
  createdAt: new Date('2026-12-06T12:00:00Z'),
  updatedAt: new Date('2026-12-06T12:00:00Z'),
};

describe('UsersService', () => {
  let service: UsersService;
  let jwt: { signAsync: ReturnType<typeof vi.fn> };
  let prisma: {
    $transaction: ReturnType<typeof vi.fn>;
    traveler: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
    travelerSession: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    travelerFavorite: {
      findMany: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    travelerVisitedPlace: {
      findMany: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    travelerRecentlyViewed: {
      findMany: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    travelerPushDevice: {
      findMany: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    place: {
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    city: {
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    restaurant: {
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    hotel: {
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    curatedTrip: {
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    jwt = {
      signAsync: vi.fn().mockResolvedValue('signed.traveler.jwt'),
    };

    prisma = {
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(prisma)),
      traveler: {
        findUnique: vi.fn().mockResolvedValue(mockTraveler),
        create: vi.fn().mockResolvedValue(mockTraveler),
        update: vi.fn().mockResolvedValue(mockTraveler),
        delete: vi.fn().mockResolvedValue(mockTraveler),
      },
      travelerSession: {
        findUnique: vi.fn(),
        create: vi.fn().mockResolvedValue({ id: 10 }),
        update: vi.fn(),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
        count: vi.fn().mockResolvedValue(1),
      },
      travelerFavorite: {
        findMany: vi.fn().mockResolvedValue([]),
        upsert: vi.fn(),
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
        count: vi.fn().mockResolvedValue(2),
      },
      travelerVisitedPlace: {
        findMany: vi.fn().mockResolvedValue([]),
        upsert: vi.fn(),
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
        count: vi.fn().mockResolvedValue(3),
      },
      travelerRecentlyViewed: {
        findMany: vi.fn().mockResolvedValue([]),
        upsert: vi.fn(),
        deleteMany: vi.fn().mockResolvedValue({ count: 2 }),
        count: vi.fn().mockResolvedValue(4),
      },
      travelerPushDevice: {
        findMany: vi.fn().mockResolvedValue([]),
        upsert: vi.fn(),
        deleteMany: vi.fn().mockResolvedValue({ count: 1 }),
        count: vi.fn().mockResolvedValue(1),
      },
      place: {
        findFirst: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
      city: {
        findFirst: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
      restaurant: {
        findFirst: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
      hotel: {
        findFirst: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
      curatedTrip: {
        findFirst: vi.fn(),
        findMany: vi.fn().mockResolvedValue([]),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
        { provide: TRAVELER_JWT_SERVICE, useValue: jwt },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('registers a traveler with only name and clientId and issues access + refresh tokens', async () => {
    prisma.traveler.findUnique.mockResolvedValueOnce(null);

    const result = await service.register({
      name: 'Aram',
      clientId: mockTraveler.clientId,
    });

    expect(result.accessToken).toBe('signed.traveler.jwt');
    expect(result.refreshToken).toMatch(/^rt_[a-f0-9]{96}$/);
    expect(result.tokenType).toBe('Bearer');
    expect(result.traveler.clientId).toBe(mockTraveler.clientId);
    expect(jwt.signAsync).toHaveBeenCalledWith({
      sub: 1,
      clientId: mockTraveler.clientId,
      sid: 10,
      typ: 'traveler',
    });
  });

  it('rejects duplicate clientId during registration', async () => {
    prisma.traveler.findUnique.mockResolvedValueOnce({ id: 1 });

    await expect(
      service.register({
        name: 'Aram',
        clientId: mockTraveler.clientId,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('rotates refresh token on valid refresh and rejects revoked/expired tokens', async () => {
    prisma.travelerSession.findUnique.mockResolvedValueOnce({
      id: 10,
      travelerId: 1,
      deviceName: 'iPhone',
      platform: 'ios',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      traveler: mockTraveler,
    });
    prisma.travelerSession.create.mockResolvedValueOnce({ id: 11 });

    const refreshed = await service.refresh({
      refreshToken: 'rt_123456789012345678901234567890',
    });

    expect(refreshed.accessToken).toBe('signed.traveler.jwt');
    expect(refreshed.refreshToken).toMatch(/^rt_/);
    expect(prisma.travelerSession.update).toHaveBeenCalledTimes(1);

    prisma.travelerSession.findUnique.mockResolvedValueOnce({
      id: 10,
      travelerId: 1,
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      traveler: mockTraveler,
    });

    await expect(
      service.refresh({ refreshToken: 'rt_123456789012345678901234567890' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns profile, preferences, and stats on getMe', async () => {
    const me = await service.getMe(1);

    expect(me.name).toBe('Aram');
    expect(me.preferences.preferredPace).toBe('BALANCED');
    expect(me.stats).toEqual({
      favoritesCount: 2,
      visitedPlacesCount: 3,
      recentlyViewedCount: 4,
      pushDevicesCount: 1,
    });
  });

  it('normalizes dietaryPreferences when updating preferences', async () => {
    await service.updatePreferences(1, {
      preferredLang: 'hy',
      dietaryPreferences: [' Vegetarian ', 'VEGAN', 'vegetarian'],
      budgetLevel: 3,
    });

    expect(prisma.traveler.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          preferredLang: 'hy',
          dietaryPreferences: ['vegetarian', 'vegan'],
          budgetLevel: 3,
        }),
      }),
    );
  });

  it('adds and enriches a favorite place by slug', async () => {
    prisma.place.findFirst.mockResolvedValueOnce({
      id: 7,
      slug: 'tatev-monastery',
    });
    prisma.travelerFavorite.upsert.mockResolvedValueOnce({
      id: 101,
      travelerId: 1,
      targetType: 'PLACE',
      targetId: 7,
      targetSlug: 'tatev-monastery',
      note: 'Sunrise visit',
      createdAt: new Date('2026-12-06T12:00:00Z'),
    });
    prisma.place.findMany.mockResolvedValueOnce([
      {
        id: 7,
        slug: 'tatev-monastery',
        nameEn: 'Tatev Monastery',
        nameHy: 'Տաթևի վանք',
        shortEn: '9th-century monastery',
        shortHy: null,
        image: 'https://example.com/tatev.jpg',
        city: { slug: 'goris', nameEn: 'Goris', nameHy: 'Գորիս' },
      },
    ]);

    const fav = await service.upsertFavorite(1, {
      targetType: 'PLACE',
      targetSlug: 'tatev-monastery',
      note: 'Sunrise visit',
    });

    expect(fav.targetId).toBe(7);
    expect(fav.item?.title).toBe('Tatev Monastery');
  });

  it('requires targetId or targetSlug for favorites', async () => {
    await expect(
      service.upsertFavorite(1, { targetType: 'PLACE' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('exports full data and deletes traveler account', async () => {
    const exported = await service.exportData(1, 'en');
    expect(exported.profile.clientId).toBe(mockTraveler.clientId);
    expect(exported.activeSessionsCount).toBe(1);

    const deleted = await service.deleteAccount(1);
    expect(deleted).toEqual({
      ok: true,
      deleted: true,
      clientId: mockTraveler.clientId,
    });
    expect(prisma.traveler.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('throws NotFoundException when deleting a nonexistent visited place', async () => {
    prisma.travelerVisitedPlace.deleteMany.mockResolvedValueOnce({ count: 0 });

    await expect(service.removeVisitedPlace(1, 999)).rejects.toThrow(
      NotFoundException,
    );
  });
});
