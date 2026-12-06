import { createHash, randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { FavoriteTargetType, Prisma, Traveler } from '@prisma/client';
import { Lang, pick, pickOpt } from '../common/lang.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  QueryFavoritesDto,
  QueryRecentlyViewedDto,
  RecordRecentlyViewedDto,
  RegisterPushDeviceDto,
  UpsertFavoriteDto,
  UpsertVisitedPlaceDto,
} from './dto/traveler-activity.dto.js';
import type {
  LogoutDto,
  RefreshTokenDto,
  RegisterTravelerDto,
} from './dto/traveler-auth.dto.js';
import type {
  UpdateTravelerPreferencesDto,
  UpdateTravelerProfileDto,
} from './dto/traveler-profile.dto.js';
import {
  TRAVELER_ACCESS_TTL_SECONDS,
  TRAVELER_JWT_SERVICE,
  TRAVELER_REFRESH_TTL_DAYS,
} from './traveler-jwt.js';
import type { AuthenticatedTraveler } from './traveler.guard.js';

const MAX_RECENTLY_VIEWED = 50;

interface ResolvedTarget {
  targetType: FavoriteTargetType;
  targetId: number;
  targetSlug: string;
}

interface EnrichedTargetSummary {
  slug: string;
  title: string;
  subtitle: string | null;
  image: string | null;
  city: { slug: string; name: string } | null;
}

function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

function generateRefreshToken(): string {
  return `rt_${randomBytes(48).toString('hex')}`;
}

function refreshExpiryDate(): Date {
  return new Date(
    Date.now() + TRAVELER_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(TRAVELER_JWT_SERVICE) private readonly jwt: JwtService,
  ) {}

  private formatProfile(t: Traveler) {
    return {
      id: t.id,
      clientId: t.clientId,
      name: t.name,
      avatarUrl: t.avatarUrl,
      bio: t.bio,
      homeCity: t.homeCity,
      preferredLang: t.preferredLang,
      lastActiveAt: t.lastActiveAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    };
  }

  private formatPreferences(t: Traveler) {
    return {
      preferredLang: t.preferredLang,
      preferredPace: t.preferredPace,
      preferredInterests: t.preferredInterests,
      dietaryPreferences: t.dietaryPreferences,
      budgetLevel: t.budgetLevel,
      notificationsEnabled: t.notificationsEnabled,
      marketingOptIn: t.marketingOptIn,
      distanceUnit: t.distanceUnit,
    };
  }

  private async signAccessToken(traveler: Traveler, sessionId: number) {
    return this.jwt.signAsync({
      sub: traveler.id,
      clientId: traveler.clientId,
      sid: sessionId,
      typ: 'traveler',
    });
  }

  private async getTravelerOrThrow(travelerId: number): Promise<Traveler> {
    const traveler = await this.prisma.traveler.findUnique({
      where: { id: travelerId },
    });
    if (!traveler) {
      throw new NotFoundException('Traveler account not found');
    }
    return traveler;
  }

  async register(dto: RegisterTravelerDto) {
    const existing = await this.prisma.traveler.findUnique({
      where: { clientId: dto.clientId },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        `Traveler with clientId "${dto.clientId}" already exists.`,
      );
    }

    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);

    const { traveler, session } = await this.prisma.$transaction(async (tx) => {
      const createdTraveler = await tx.traveler.create({
        data: {
          clientId: dto.clientId,
          name: dto.name,
          preferredLang: dto.preferredLang ?? 'en',
        },
      });

      const createdSession = await tx.travelerSession.create({
        data: {
          travelerId: createdTraveler.id,
          refreshTokenHash,
          deviceName: dto.deviceName,
          platform: dto.platform,
          expiresAt: refreshExpiryDate(),
        },
      });

      return { traveler: createdTraveler, session: createdSession };
    });

    const accessToken = await this.signAccessToken(traveler, session.id);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer' as const,
      expiresIn: TRAVELER_ACCESS_TTL_SECONDS,
      traveler: this.formatProfile(traveler),
      preferences: this.formatPreferences(traveler),
    };
  }

  async refresh(dto: RefreshTokenDto) {
    const tokenHash = hashToken(dto.refreshToken);
    const existing = await this.prisma.travelerSession.findUnique({
      where: { refreshTokenHash: tokenHash },
      include: { traveler: true },
    });

    if (
      !existing ||
      existing.revokedAt !== null ||
      existing.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const nextRefreshToken = generateRefreshToken();
    const nextRefreshHash = hashToken(nextRefreshToken);
    const now = new Date();

    const { traveler, session } = await this.prisma.$transaction(async (tx) => {
      await tx.travelerSession.update({
        where: { id: existing.id },
        data: { revokedAt: now, lastUsedAt: now },
      });

      const nextSession = await tx.travelerSession.create({
        data: {
          travelerId: existing.travelerId,
          refreshTokenHash: nextRefreshHash,
          deviceName: existing.deviceName,
          platform: existing.platform,
          expiresAt: refreshExpiryDate(),
        },
      });

      const updatedTraveler = await tx.traveler.update({
        where: { id: existing.travelerId },
        data: { lastActiveAt: now },
      });

      return { traveler: updatedTraveler, session: nextSession };
    });

    const accessToken = await this.signAccessToken(traveler, session.id);

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      tokenType: 'Bearer' as const,
      expiresIn: TRAVELER_ACCESS_TTL_SECONDS,
      traveler: this.formatProfile(traveler),
    };
  }

  async logout(auth: AuthenticatedTraveler, dto: LogoutDto) {
    const now = new Date();

    if (dto.allDevices) {
      const res = await this.prisma.travelerSession.updateMany({
        where: { travelerId: auth.id, revokedAt: null },
        data: { revokedAt: now },
      });
      return { ok: true, revokedSessions: res.count };
    }

    if (dto.refreshToken) {
      const res = await this.prisma.travelerSession.updateMany({
        where: {
          travelerId: auth.id,
          revokedAt: null,
          OR: [
            { id: auth.sessionId },
            { refreshTokenHash: hashToken(dto.refreshToken) },
          ],
        },
        data: { revokedAt: now },
      });
      return { ok: true, revokedSessions: res.count };
    }

    const res = await this.prisma.travelerSession.updateMany({
      where: { id: auth.sessionId, travelerId: auth.id, revokedAt: null },
      data: { revokedAt: now },
    });
    return { ok: true, revokedSessions: res.count };
  }

  async getMe(travelerId: number) {
    const [
      traveler,
      favoritesCount,
      visitedPlacesCount,
      recentlyViewedCount,
      pushDevicesCount,
    ] = await Promise.all([
      this.getTravelerOrThrow(travelerId),
      this.prisma.travelerFavorite.count({ where: { travelerId } }),
      this.prisma.travelerVisitedPlace.count({ where: { travelerId } }),
      this.prisma.travelerRecentlyViewed.count({ where: { travelerId } }),
      this.prisma.travelerPushDevice.count({
        where: { travelerId, active: true },
      }),
    ]);

    return {
      ...this.formatProfile(traveler),
      preferences: this.formatPreferences(traveler),
      stats: {
        favoritesCount,
        visitedPlacesCount,
        recentlyViewedCount,
        pushDevicesCount,
      },
    };
  }

  async updateProfile(travelerId: number, dto: UpdateTravelerProfileDto) {
    await this.getTravelerOrThrow(travelerId);

    const updated = await this.prisma.traveler.update({
      where: { id: travelerId },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.homeCity !== undefined && { homeCity: dto.homeCity }),
        lastActiveAt: new Date(),
      },
    });

    return this.formatProfile(updated);
  }

  async getPreferences(travelerId: number) {
    const traveler = await this.getTravelerOrThrow(travelerId);
    return this.formatPreferences(traveler);
  }

  async updatePreferences(
    travelerId: number,
    dto: UpdateTravelerPreferencesDto,
  ) {
    await this.getTravelerOrThrow(travelerId);

    const normalizedDietary = dto.dietaryPreferences
      ? [
          ...new Set(
            dto.dietaryPreferences
              .map((d) => d.trim().toLowerCase())
              .filter(Boolean),
          ),
        ]
      : undefined;

    const updated = await this.prisma.traveler.update({
      where: { id: travelerId },
      data: {
        ...(dto.preferredLang !== undefined && {
          preferredLang: dto.preferredLang,
        }),
        ...(dto.preferredPace !== undefined && {
          preferredPace: dto.preferredPace,
        }),
        ...(dto.preferredInterests !== undefined && {
          preferredInterests: dto.preferredInterests,
        }),
        ...(normalizedDietary !== undefined && {
          dietaryPreferences: normalizedDietary,
        }),
        ...(dto.budgetLevel !== undefined && { budgetLevel: dto.budgetLevel }),
        ...(dto.notificationsEnabled !== undefined && {
          notificationsEnabled: dto.notificationsEnabled,
        }),
        ...(dto.marketingOptIn !== undefined && {
          marketingOptIn: dto.marketingOptIn,
        }),
        ...(dto.distanceUnit !== undefined && { distanceUnit: dto.distanceUnit }),
        lastActiveAt: new Date(),
      },
    });

    return this.formatPreferences(updated);
  }

  // -------------------------------------------------------------------------
  // Favorites
  // -------------------------------------------------------------------------

  async listFavorites(travelerId: number, q: QueryFavoritesDto) {
    const rows = await this.prisma.travelerFavorite.findMany({
      where: {
        travelerId,
        ...(q.targetType && { targetType: q.targetType }),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    const enriched = await this.enrichTargets(rows, q.lang);
    return rows.map((row) => ({
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      targetSlug: row.targetSlug,
      note: row.note,
      createdAt: row.createdAt,
      item: enriched.get(`${row.targetType}:${row.targetId}`) ?? null,
    }));
  }

  async upsertFavorite(travelerId: number, dto: UpsertFavoriteDto) {
    const resolved = await this.resolveTarget(
      dto.targetType,
      dto.targetId,
      dto.targetSlug,
    );

    const row = await this.prisma.travelerFavorite.upsert({
      where: {
        travelerId_targetType_targetId: {
          travelerId,
          targetType: resolved.targetType,
          targetId: resolved.targetId,
        },
      },
      update: {
        targetSlug: resolved.targetSlug,
        ...(dto.note !== undefined && { note: dto.note }),
      },
      create: {
        travelerId,
        targetType: resolved.targetType,
        targetId: resolved.targetId,
        targetSlug: resolved.targetSlug,
        note: dto.note,
      },
    });

    const enriched = await this.enrichTargets([row], 'en');
    return {
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      targetSlug: row.targetSlug,
      note: row.note,
      createdAt: row.createdAt,
      item: enriched.get(`${row.targetType}:${row.targetId}`) ?? null,
    };
  }

  async removeFavorite(
    travelerId: number,
    targetTypeRaw: string,
    targetId: number,
  ) {
    const normalizedType = targetTypeRaw
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .replace(/-/g, '_');

    const validTypes: readonly string[] = [
      'PLACE',
      'CITY',
      'RESTAURANT',
      'HOTEL',
      'CURATED_TRIP',
    ];
    if (!validTypes.includes(normalizedType)) {
      throw new BadRequestException(`Invalid targetType "${targetTypeRaw}".`);
    }

    const res = await this.prisma.travelerFavorite.deleteMany({
      where: {
        travelerId,
        targetType: normalizedType as FavoriteTargetType,
        targetId,
      },
    });
    if (res.count === 0) {
      throw new NotFoundException('Favorite item not found');
    }

    return { ok: true, removed: true };
  }

  // -------------------------------------------------------------------------
  // Visited places
  // -------------------------------------------------------------------------

  async listVisitedPlaces(travelerId: number, lang: Lang = 'en') {
    const rows = await this.prisma.travelerVisitedPlace.findMany({
      where: { travelerId },
      include: {
        place: {
          include: {
            city: { select: { slug: true, nameEn: true, nameHy: true } },
          },
        },
      },
      orderBy: [{ visitedAt: 'desc' }, { id: 'desc' }],
    });

    return rows.map((row) => ({
      id: row.id,
      placeId: row.placeId,
      visitedAt: row.visitedAt,
      rating: row.rating,
      note: row.note,
      place: {
        id: row.place.id,
        slug: row.place.slug,
        name: pick(lang, row.place.nameEn, row.place.nameHy),
        short: pick(lang, row.place.shortEn, row.place.shortHy),
        category: row.place.category,
        image: row.place.image,
        latitude: row.place.latitude,
        longitude: row.place.longitude,
        city: row.place.city
          ? {
              slug: row.place.city.slug,
              name: pick(lang, row.place.city.nameEn, row.place.city.nameHy),
            }
          : null,
      },
    }));
  }

  async upsertVisitedPlace(travelerId: number, dto: UpsertVisitedPlaceDto) {
    if (!dto.placeId && !dto.placeSlug) {
      throw new BadRequestException(
        'Either placeId or placeSlug must be provided.',
      );
    }

    const place = await this.prisma.place.findFirst({
      where: {
        published: true,
        ...(dto.placeId ? { id: dto.placeId } : { slug: dto.placeSlug }),
      },
      select: { id: true },
    });

    if (!place) {
      throw new NotFoundException('Place not found');
    }

    const visitedDate = dto.visitedAt ? new Date(dto.visitedAt) : new Date();

    return this.prisma.travelerVisitedPlace.upsert({
      where: {
        travelerId_placeId: { travelerId, placeId: place.id },
      },
      update: {
        ...(dto.visitedAt !== undefined && { visitedAt: visitedDate }),
        ...(dto.rating !== undefined && { rating: dto.rating }),
        ...(dto.note !== undefined && { note: dto.note }),
      },
      create: {
        travelerId,
        placeId: place.id,
        visitedAt: visitedDate,
        rating: dto.rating,
        note: dto.note,
      },
    });
  }

  async removeVisitedPlace(travelerId: number, placeId: number) {
    const res = await this.prisma.travelerVisitedPlace.deleteMany({
      where: { travelerId, placeId },
    });
    if (res.count === 0) {
      throw new NotFoundException('Visited place entry not found');
    }
    return { ok: true, removed: true };
  }

  // -------------------------------------------------------------------------
  // Recently viewed
  // -------------------------------------------------------------------------

  async listRecentlyViewed(travelerId: number, q: QueryRecentlyViewedDto) {
    const rows = await this.prisma.travelerRecentlyViewed.findMany({
      where: {
        travelerId,
        ...(q.targetType && { targetType: q.targetType }),
      },
      orderBy: [{ viewedAt: 'desc' }, { id: 'desc' }],
      take: q.limit,
    });

    const enriched = await this.enrichTargets(rows, q.lang);
    return rows.map((row) => ({
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      targetSlug: row.targetSlug,
      viewedAt: row.viewedAt,
      item: enriched.get(`${row.targetType}:${row.targetId}`) ?? null,
    }));
  }

  async recordRecentlyViewed(
    travelerId: number,
    dto: RecordRecentlyViewedDto,
  ) {
    const resolved = await this.resolveTarget(
      dto.targetType,
      dto.targetId,
      dto.targetSlug,
    );

    const row = await this.prisma.travelerRecentlyViewed.upsert({
      where: {
        travelerId_targetType_targetId: {
          travelerId,
          targetType: resolved.targetType,
          targetId: resolved.targetId,
        },
      },
      update: {
        targetSlug: resolved.targetSlug,
        viewedAt: new Date(),
      },
      create: {
        travelerId,
        targetType: resolved.targetType,
        targetId: resolved.targetId,
        targetSlug: resolved.targetSlug,
        viewedAt: new Date(),
      },
    });

    // Keep recently viewed history bounded per traveler
    const overflow = await this.prisma.travelerRecentlyViewed.findMany({
      where: { travelerId },
      orderBy: [{ viewedAt: 'desc' }, { id: 'desc' }],
      skip: MAX_RECENTLY_VIEWED,
      select: { id: true },
    });
    if (overflow.length > 0) {
      await this.prisma.travelerRecentlyViewed.deleteMany({
        where: { id: { in: overflow.map((o) => o.id) } },
      });
    }

    return row;
  }

  async clearRecentlyViewed(travelerId: number) {
    const res = await this.prisma.travelerRecentlyViewed.deleteMany({
      where: { travelerId },
    });
    return { ok: true, cleared: res.count };
  }

  // -------------------------------------------------------------------------
  // Push devices
  // -------------------------------------------------------------------------

  async listPushDevices(travelerId: number) {
    return this.prisma.travelerPushDevice.findMany({
      where: { travelerId },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    });
  }

  async registerPushDevice(travelerId: number, dto: RegisterPushDeviceDto) {
    return this.prisma.travelerPushDevice.upsert({
      where: { token: dto.token },
      update: {
        travelerId,
        platform: dto.platform,
        deviceId: dto.deviceId,
        appVersion: dto.appVersion,
        active: true,
      },
      create: {
        travelerId,
        token: dto.token,
        platform: dto.platform,
        deviceId: dto.deviceId,
        appVersion: dto.appVersion,
        active: true,
      },
    });
  }

  async removePushDevice(travelerId: number, id: number) {
    const res = await this.prisma.travelerPushDevice.deleteMany({
      where: { id, travelerId },
    });
    if (res.count === 0) {
      throw new NotFoundException('Push device not found');
    }
    return { ok: true, removed: true };
  }

  // -------------------------------------------------------------------------
  // Data export & account deletion
  // -------------------------------------------------------------------------

  async exportData(travelerId: number, lang: Lang = 'en') {
    const [
      traveler,
      favorites,
      visitedPlaces,
      recentlyViewed,
      pushDevices,
      activeSessionsCount,
    ] = await Promise.all([
      this.getTravelerOrThrow(travelerId),
      this.listFavorites(travelerId, { lang }),
      this.listVisitedPlaces(travelerId, lang),
      this.listRecentlyViewed(travelerId, { lang, limit: MAX_RECENTLY_VIEWED }),
      this.listPushDevices(travelerId),
      this.prisma.travelerSession.count({
        where: {
          travelerId,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
      }),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      profile: this.formatProfile(traveler),
      preferences: this.formatPreferences(traveler),
      favorites,
      visitedPlaces,
      recentlyViewed,
      pushDevices,
      activeSessionsCount,
    };
  }

  async deleteAccount(travelerId: number) {
    const traveler = await this.getTravelerOrThrow(travelerId);

    await this.prisma.traveler.delete({
      where: { id: traveler.id },
    });

    return {
      ok: true,
      deleted: true,
      clientId: traveler.clientId,
    };
  }

  // -------------------------------------------------------------------------
  // Shared target resolution & batch enrichment
  // -------------------------------------------------------------------------

  private async resolveTarget(
    targetType: FavoriteTargetType,
    targetId?: number,
    targetSlug?: string,
  ): Promise<ResolvedTarget> {
    if (!targetId && !targetSlug) {
      throw new BadRequestException(
        'Either targetId or targetSlug must be provided.',
      );
    }

    switch (targetType) {
      case 'PLACE': {
        const place = await this.prisma.place.findFirst({
          where: {
            published: true,
            ...(targetId ? { id: targetId } : { slug: targetSlug }),
          },
          select: { id: true, slug: true },
        });
        if (!place) throw new NotFoundException('Place not found');
        return { targetType, targetId: place.id, targetSlug: place.slug };
      }
      case 'CITY': {
        const city = await this.prisma.city.findFirst({
          where: {
            published: true,
            ...(targetId ? { id: targetId } : { slug: targetSlug }),
          },
          select: { id: true, slug: true },
        });
        if (!city) throw new NotFoundException('City not found');
        return { targetType, targetId: city.id, targetSlug: city.slug };
      }
      case 'RESTAURANT': {
        const restaurant = await this.prisma.restaurant.findFirst({
          where: {
            published: true,
            ...(targetId ? { id: targetId } : { slug: targetSlug }),
          },
          select: { id: true, slug: true },
        });
        if (!restaurant) throw new NotFoundException('Restaurant not found');
        return {
          targetType,
          targetId: restaurant.id,
          targetSlug: restaurant.slug,
        };
      }
      case 'HOTEL': {
        const hotel = await this.prisma.hotel.findFirst({
          where: {
            published: true,
            ...(targetId ? { id: targetId } : { slug: targetSlug }),
          },
          select: { id: true, slug: true },
        });
        if (!hotel) throw new NotFoundException('Hotel not found');
        return {
          targetType,
          targetId: hotel.id,
          targetSlug: hotel.slug ?? String(hotel.id),
        };
      }
      case 'CURATED_TRIP': {
        const trip = await this.prisma.curatedTrip.findFirst({
          where: {
            published: true,
            ...(targetId ? { id: targetId } : { slug: targetSlug }),
          },
          select: { id: true, slug: true },
        });
        if (!trip) throw new NotFoundException('Curated trip not found');
        return { targetType, targetId: trip.id, targetSlug: trip.slug };
      }
    }
  }

  private async enrichTargets(
    rows: Array<{ targetType: FavoriteTargetType; targetId: number }>,
    lang: Lang,
  ): Promise<Map<string, EnrichedTargetSummary>> {
    const idsByType: Record<FavoriteTargetType, number[]> = {
      PLACE: [],
      CITY: [],
      RESTAURANT: [],
      HOTEL: [],
      CURATED_TRIP: [],
    };

    for (const r of rows) {
      idsByType[r.targetType].push(r.targetId);
    }

    const [places, cities, restaurants, hotels, curatedTrips] =
      await Promise.all([
        idsByType.PLACE.length
          ? this.prisma.place.findMany({
              where: { id: { in: idsByType.PLACE } },
              include: {
                city: { select: { slug: true, nameEn: true, nameHy: true } },
              },
            })
          : [],
        idsByType.CITY.length
          ? this.prisma.city.findMany({
              where: { id: { in: idsByType.CITY } },
            })
          : [],
        idsByType.RESTAURANT.length
          ? this.prisma.restaurant.findMany({
              where: { id: { in: idsByType.RESTAURANT } },
              include: {
                city: { select: { slug: true, nameEn: true, nameHy: true } },
              },
            })
          : [],
        idsByType.HOTEL.length
          ? this.prisma.hotel.findMany({
              where: { id: { in: idsByType.HOTEL } },
              include: {
                city: { select: { slug: true, nameEn: true, nameHy: true } },
              },
            })
          : [],
        idsByType.CURATED_TRIP.length
          ? this.prisma.curatedTrip.findMany({
              where: { id: { in: idsByType.CURATED_TRIP } },
              include: {
                city: { select: { slug: true, nameEn: true, nameHy: true } },
              },
            })
          : [],
      ]);

    const map = new Map<string, EnrichedTargetSummary>();

    for (const p of places) {
      map.set(`PLACE:${p.id}`, {
        slug: p.slug,
        title: pick(lang, p.nameEn, p.nameHy),
        subtitle: pick(lang, p.shortEn, p.shortHy),
        image: p.image,
        city: p.city
          ? { slug: p.city.slug, name: pick(lang, p.city.nameEn, p.city.nameHy) }
          : null,
      });
    }

    for (const c of cities) {
      map.set(`CITY:${c.id}`, {
        slug: c.slug,
        title: pick(lang, c.nameEn, c.nameHy),
        subtitle: pick(lang, c.taglineEn, c.taglineHy),
        image: c.heroImage,
        city: { slug: c.slug, name: pick(lang, c.nameEn, c.nameHy) },
      });
    }

    for (const r of restaurants) {
      map.set(`RESTAURANT:${r.id}`, {
        slug: r.slug,
        title: pick(lang, r.nameEn, r.nameHy),
        subtitle: pickOpt(lang, r.cuisineEn, r.cuisineHy),
        image: r.image,
        city: {
          slug: r.city.slug,
          name: pick(lang, r.city.nameEn, r.city.nameHy),
        },
      });
    }

    for (const h of hotels) {
      map.set(`HOTEL:${h.id}`, {
        slug: h.slug ?? String(h.id),
        title: pick(lang, h.name, h.nameHy),
        subtitle: pickOpt(lang, h.shortEn, h.shortHy),
        image: h.image ?? h.images[0] ?? null,
        city: {
          slug: h.city.slug,
          name: pick(lang, h.city.nameEn, h.city.nameHy),
        },
      });
    }

    for (const t of curatedTrips) {
      map.set(`CURATED_TRIP:${t.id}`, {
        slug: t.slug,
        title: pick(lang, t.titleEn, t.titleHy),
        subtitle: pickOpt(lang, t.subtitleEn, t.subtitleHy),
        image: t.image,
        city: t.city
          ? { slug: t.city.slug, name: pick(lang, t.city.nameEn, t.city.nameHy) }
          : null,
      });
    }

    return map;
  }
}
