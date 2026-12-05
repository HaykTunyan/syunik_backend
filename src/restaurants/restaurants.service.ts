import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { Lang, pick, pickList, pickOpt } from '../common/lang.js';
import { estimateDriveMinutes, haversineKm } from '../trips/trips.engine.js';
import {
  QueryNearbyRestaurantsDto,
  QueryRestaurantMarkersDto,
  QueryRestaurantsDto,
  RecommendRestaurantsDto,
} from './dto/restaurant.dto.js';
import {
  matchesRestaurantFilters,
  restaurantWithCity,
  type RestaurantWithCity,
} from './restaurants.helpers.js';

export interface GeoOrigin {
  latitude: number;
  longitude: number;
  name?: string;
  kind?: 'coordinates' | 'city' | 'place';
}

const defaultOrder: Prisma.RestaurantOrderByWithRelationInput[] = [
  { featured: 'desc' },
  { sortOrder: 'asc' },
  { rating: { sort: 'desc', nulls: 'last' } },
  { id: 'asc' },
];

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  private toListItem(
    r: RestaurantWithCity,
    lang: Lang,
    origin?: GeoOrigin | null,
  ) {
    const distanceKm = origin
      ? haversineKm(origin.latitude, origin.longitude, r.latitude, r.longitude)
      : undefined;
    const priceRange =
      r.priceRange ?? '$'.repeat(Math.min(4, Math.max(1, r.priceLevel)));
    const images = r.images.length ? r.images : r.image ? [r.image] : [];

    return {
      id: r.id,
      slug: r.slug,
      name: pick(lang, r.nameEn, r.nameHy),
      short: pickOpt(lang, r.shortEn, r.shortHy),
      description: pickOpt(lang, r.descriptionEn, r.descriptionHy),
      region: pick(lang, r.regionEn, r.regionHy),
      city: {
        slug: r.city.slug,
        name: pick(lang, r.city.nameEn, r.city.nameHy),
      },
      street: pickOpt(lang, r.streetEn, r.streetHy),
      address: pickOpt(lang, r.addressEn, r.addressHy),
      phone: r.phone,
      website: r.website,
      instagram: r.instagram,
      bookingUrl: r.bookingUrl,
      menuUrl: r.menuUrl,
      image: r.image ?? images[0] ?? null,
      images,
      openingHours: pickOpt(lang, r.openingHoursEn, r.openingHoursHy),
      openingHoursSchedule: r.openingHours,
      cuisine: pickOpt(lang, r.cuisineEn, r.cuisineHy),
      cuisines: r.cuisines,
      dietaryOptions: r.dietaryOptions,
      tags: r.tags,
      signatureDishes: pickList(lang, r.signatureDishesEn, r.signatureDishesHy),
      priceLevel: r.priceLevel,
      priceRange,
      averageCheckAmd: r.averageCheckAmd,
      rating: r.rating,
      reviewCount: r.reviewCount,
      visitMinutes: r.visitMinutes,
      featured: r.featured,
      isFeatured: r.featured,
      isActive: r.published,
      latitude: r.latitude,
      longitude: r.longitude,
      ...(distanceKm !== undefined && {
        distanceKm,
        distanceMeters: Math.round(distanceKm * 1000),
        estimatedDriveMinutes: estimateDriveMinutes(distanceKm),
      }),
    };
  }

  private buildBaseWhere(filters: {
    city?: string;
    priceLevel?: number;
    maxPriceLevel?: number;
    minRating?: number;
    featured?: boolean;
  }): Prisma.RestaurantWhereInput {
    const priceFilter: Prisma.IntFilter | undefined =
      filters.priceLevel !== undefined
        ? { equals: filters.priceLevel }
        : filters.maxPriceLevel !== undefined
          ? { lte: filters.maxPriceLevel }
          : undefined;

    return {
      published: true,
      ...(filters.city && {
        city: { slug: filters.city.trim().toLowerCase() },
      }),
      ...(priceFilter && { priceLevel: priceFilter }),
      ...(filters.minRating !== undefined && {
        rating: { gte: filters.minRating },
      }),
      ...(filters.featured !== undefined && { featured: filters.featured }),
    };
  }

  private resolveCoords(params: {
    lat?: number;
    lng?: number;
    latitude?: number;
    longitude?: number;
  }): { latitude: number; longitude: number } | null {
    const resolvedLat = params.lat ?? params.latitude;
    const resolvedLng = params.lng ?? params.longitude;
    const hasLat = resolvedLat !== undefined;
    const hasLng = resolvedLng !== undefined;

    if (hasLat !== hasLng) {
      throw new BadRequestException(
        'Both lat/latitude and lng/longitude must be provided together.',
      );
    }

    if (!hasLat || !hasLng) return null;
    return { latitude: resolvedLat!, longitude: resolvedLng! };
  }

  private resolveRadiusKm(params: {
    radius?: number;
    radiusKm?: number;
  }): number | undefined {
    if (params.radiusKm !== undefined) return params.radiusKm;
    if (params.radius !== undefined) return params.radius / 1000;
    return undefined;
  }

  private async resolveOrigin(params: {
    lat?: number;
    lng?: number;
    latitude?: number;
    longitude?: number;
    city?: string;
    place?: string;
    lang: Lang;
  }): Promise<GeoOrigin | null> {
    const coords = this.resolveCoords(params);
    if (coords) {
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        name: params.lang === 'hy' ? 'Ընթացիկ վայր' : 'Current location',
        kind: 'coordinates',
      };
    }

    if (params.place) {
      const placeSlug = params.place.trim().toLowerCase();
      const place = await this.prisma.place.findFirst({
        where: { slug: placeSlug, published: true },
        select: {
          slug: true,
          nameEn: true,
          nameHy: true,
          latitude: true,
          longitude: true,
        },
      });
      if (!place) {
        throw new NotFoundException(`Place "${params.place}" not found.`);
      }
      if (place.latitude === null || place.longitude === null) {
        throw new BadRequestException(
          `Place "${params.place}" does not have map coordinates.`,
        );
      }
      return {
        latitude: place.latitude,
        longitude: place.longitude,
        name: pick(params.lang, place.nameEn, place.nameHy),
        kind: 'place',
      };
    }

    if (params.city) {
      const citySlug = params.city.trim().toLowerCase();
      const city = await this.prisma.city.findFirst({
        where: { slug: citySlug, published: true },
        select: {
          slug: true,
          nameEn: true,
          nameHy: true,
          latitude: true,
          longitude: true,
        },
      });
      if (!city) {
        throw new NotFoundException(`City "${params.city}" not found.`);
      }
      return {
        latitude: city.latitude,
        longitude: city.longitude,
        name: pick(params.lang, city.nameEn, city.nameHy),
        kind: 'city',
      };
    }

    return null;
  }

  async findAll(q: QueryRestaurantsDto) {
    const coords = this.resolveCoords(q);
    const radiusKm = this.resolveRadiusKm(q);
    const searchQuery = q.search ?? q.q;
    const effectiveSort = q.sort ?? (coords ? 'distance' : 'featured');

    if (radiusKm !== undefined && !coords) {
      throw new BadRequestException(
        'lat/latitude and lng/longitude are required when radius or radiusKm is specified.',
      );
    }
    if ((effectiveSort === 'distance' || effectiveSort === 'nearest') && !coords) {
      throw new BadRequestException(
        'lat/latitude and lng/longitude are required when sorting by distance.',
      );
    }

    const origin: GeoOrigin | null = coords
      ? { latitude: coords.latitude, longitude: coords.longitude, kind: 'coordinates' }
      : null;

    const rows = await this.prisma.restaurant.findMany({
      where: this.buildBaseWhere(q),
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    let items = rows
      .filter((r) =>
        matchesRestaurantFilters(r, {
          cuisine: q.cuisine,
          dietary: q.dietary,
          tag: q.tag,
          q: searchQuery,
        }),
      )
      .map((r) => this.toListItem(r, q.lang, origin));

    if (origin && radiusKm !== undefined) {
      items = items.filter((item) => (item.distanceKm ?? Infinity) <= radiusKm);
    }

    switch (effectiveSort) {
      case 'rating':
        items.sort(
          (a, b) =>
            (b.rating ?? -1) - (a.rating ?? -1) || b.reviewCount - a.reviewCount,
        );
        break;
      case 'price_asc':
        items.sort(
          (a, b) => a.priceLevel - b.priceLevel || (b.rating ?? -1) - (a.rating ?? -1),
        );
        break;
      case 'price_desc':
        items.sort(
          (a, b) => b.priceLevel - a.priceLevel || (b.rating ?? -1) - (a.rating ?? -1),
        );
        break;
      case 'distance':
      case 'nearest':
        items.sort(
          (a, b) =>
            (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) ||
            (b.rating ?? -1) - (a.rating ?? -1),
        );
        break;
      case 'name':
        items.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        break;
    }

    const total = items.length;
    const page = q.page ?? 1;
    const limit = q.limit ?? 20;
    const skip = q.offset !== undefined ? q.offset : (page - 1) * limit;
    const pagedItems = items.slice(skip, skip + limit);

    return {
      items: pagedItems,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async markers(q: QueryRestaurantMarkersDto) {
    const where: Prisma.RestaurantWhereInput = {
      ...this.buildBaseWhere(q),
      ...(q.minLat !== undefined || q.maxLat !== undefined
        ? {
            latitude: {
              ...(q.minLat !== undefined && { gte: q.minLat }),
              ...(q.maxLat !== undefined && { lte: q.maxLat }),
            },
          }
        : {}),
      ...(q.minLng !== undefined || q.maxLng !== undefined
        ? {
            longitude: {
              ...(q.minLng !== undefined && { gte: q.minLng }),
              ...(q.maxLng !== undefined && { lte: q.maxLng }),
            },
          }
        : {}),
    };

    const rows = await this.prisma.restaurant.findMany({
      where,
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    return rows
      .filter((r) => matchesRestaurantFilters(r, q))
      .map((r) => ({
        type: 'restaurant' as const,
        id: r.id,
        slug: r.slug,
        name: pick(q.lang, r.nameEn, r.nameHy),
        cuisine: pickOpt(q.lang, r.cuisineEn, r.cuisineHy),
        priceLevel: r.priceLevel,
        rating: r.rating,
        image: r.image,
        featured: r.featured,
        city: {
          slug: r.city.slug,
          name: pick(q.lang, r.city.nameEn, r.city.nameHy),
        },
        latitude: r.latitude,
        longitude: r.longitude,
      }));
  }

  async findNearby(q: QueryNearbyRestaurantsDto) {
    const origin = await this.resolveOrigin({
      lat: q.lat,
      lng: q.lng,
      latitude: q.latitude,
      longitude: q.longitude,
      city: q.city,
      place: q.place,
      lang: q.lang,
    });

    if (!origin) {
      throw new BadRequestException(
        'Provide lat/lng (or latitude/longitude), or a city or place slug.',
      );
    }

    const radiusKm = q.radius !== undefined ? q.radius / 1000 : q.radiusKm;

    const rows = await this.prisma.restaurant.findMany({
      where: this.buildBaseWhere({
        maxPriceLevel: q.maxPriceLevel,
        minRating: q.minRating,
      }),
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    const restaurants = rows
      .filter((r) => matchesRestaurantFilters(r, q))
      .map((r) => this.toListItem(r, q.lang, origin))
      .filter((item) => (item.distanceKm ?? Infinity) <= radiusKm)
      .sort(
        (a, b) =>
          (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) ||
          (b.rating ?? -1) - (a.rating ?? -1),
      )
      .slice(0, q.limit);

    return {
      origin,
      radiusKm,
      count: restaurants.length,
      restaurants,
    };
  }

  async getFilters(lang: Lang) {
    const rows = await this.prisma.restaurant.findMany({
      where: { published: true },
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    const cityMap = new Map<string, { slug: string; name: string; count: number }>();
    const cuisines = new Set<string>();
    const dietaryOptions = new Set<string>();
    const tags = new Set<string>();
    const priceLevels = new Set<number>();

    for (const r of rows) {
      const existing = cityMap.get(r.city.slug);
      if (existing) {
        existing.count += 1;
      } else {
        cityMap.set(r.city.slug, {
          slug: r.city.slug,
          name: pick(lang, r.city.nameEn, r.city.nameHy),
          count: 1,
        });
      }

      for (const c of r.cuisines) cuisines.add(c);
      for (const d of r.dietaryOptions) dietaryOptions.add(d);
      for (const t of r.tags) tags.add(t);
      priceLevels.add(r.priceLevel);
    }

    return {
      totalRestaurants: rows.length,
      cities: [...cityMap.values()],
      cuisines: [...cuisines].sort(),
      dietaryOptions: [...dietaryOptions].sort(),
      tags: [...tags].sort(),
      priceLevels: [...priceLevels].sort((a, b) => a - b),
    };
  }

  async recommend(q: RecommendRestaurantsDto) {
    const origin = await this.resolveOrigin({
      lat: q.lat,
      lng: q.lng,
      latitude: q.latitude,
      longitude: q.longitude,
      city: q.city,
      place: q.place,
      lang: q.lang,
    });

    const hasCoords =
      (q.lat ?? q.latitude) !== undefined && (q.lng ?? q.longitude) !== undefined;
    const explicitRadiusKm = this.resolveRadiusKm(q);
    const searchQuery = q.search ?? q.q;

    const filterByCity =
      q.city && !hasCoords && !q.place && explicitRadiusKm === undefined;

    const rows = await this.prisma.restaurant.findMany({
      where: this.buildBaseWhere({
        ...(filterByCity && { city: q.city }),
        maxPriceLevel: q.maxPriceLevel,
        minRating: q.minRating,
      }),
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    const radiusLimit =
      explicitRadiusKm ?? (q.place || hasCoords ? 35 : undefined);

    const scored = rows
      .filter((r) => {
        if (q.maxVisitMinutes !== undefined && r.visitMinutes > q.maxVisitMinutes) {
          return false;
        }
        return matchesRestaurantFilters(r, {
          cuisine: q.cuisine,
          dietary: q.dietary,
          tag: q.tag,
          q: searchQuery,
        });
      })
      .map((r) => {
        const base = this.toListItem(r, q.lang, origin);
        const distanceKm = base.distanceKm;
        if (radiusLimit !== undefined && distanceKm !== undefined && distanceKm > radiusLimit) {
          return null;
        }

        const matchReasons: string[] = [];
        let score = 0;

        if (r.featured) {
          score += 2;
          matchReasons.push(q.lang === 'hy' ? 'Առաջարկվող վայր' : 'Featured in Syunik');
        }
        if (r.rating !== null) {
          score += r.rating;
          if (r.rating >= 4.5) {
            matchReasons.push(
              q.lang === 'hy'
                ? `Բարձր վարկանիշ (${r.rating}/5)`
                : `Highly rated (${r.rating}/5)`,
            );
          }
        }
        if (q.cuisine) {
          score += 3;
          matchReasons.push(
            q.lang === 'hy'
              ? `Համապատասխանում է խոհանոցին՝ ${q.cuisine}`
              : `Matches cuisine: ${q.cuisine}`,
          );
        }
        if (q.dietary) {
          score += 3;
          matchReasons.push(
            q.lang === 'hy'
              ? `Սննդակարգ՝ ${q.dietary}`
              : `Supports dietary option: ${q.dietary}`,
          );
        }
        if (q.tag) {
          score += 2;
          matchReasons.push(
            q.lang === 'hy' ? `Հատկանիշ՝ ${q.tag}` : `Matches feature: ${q.tag}`,
          );
        }
        if (q.maxPriceLevel !== undefined) {
          score += Math.max(0, q.maxPriceLevel - r.priceLevel + 1);
          matchReasons.push(
            q.lang === 'hy'
              ? `Գնային մակարդակ ${r.priceLevel}/4`
              : `Within budget (price level ${r.priceLevel}/4)`,
          );
        }
        if (distanceKm !== undefined && origin) {
          const proximityBonus = Math.max(0, 6 - distanceKm / 5);
          score += proximityBonus;
          matchReasons.push(
            q.lang === 'hy'
              ? `${origin.name}-ից ${distanceKm} կմ հեռավորությամբ`
              : `${distanceKm} km from ${origin.name}`,
          );
        } else if (q.city) {
          matchReasons.push(
            q.lang === 'hy'
              ? `Գտնվում է ${base.city.name} քաղաքում`
              : `Located in ${base.city.name}`,
          );
        }

        const dishes = base.signatureDishes.slice(0, 3).join(', ');
        const summaryParts = [
          `${base.name} (${base.city.name})`,
          base.cuisine ?? undefined,
          base.rating !== null ? `Rating ${base.rating}/5` : undefined,
          `Price ${base.priceLevel}/4`,
          distanceKm !== undefined ? `${distanceKm} km away` : undefined,
          dishes ? `Signature: ${dishes}` : undefined,
        ].filter(Boolean);

        return {
          ...base,
          description: pickOpt(q.lang, r.descriptionEn, r.descriptionHy),
          website: r.website,
          instagram: r.instagram,
          bookingUrl: r.bookingUrl,
          menuUrl: r.menuUrl,
          score: Math.round(score * 100) / 100,
          matchReasons,
          summary: summaryParts.join(' · '),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort(
        (a, b) =>
          b.score - a.score ||
          (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
      );

    return {
      query: {
        lang: q.lang,
        city: q.city ?? null,
        place: q.place ?? null,
        cuisine: q.cuisine ?? null,
        dietary: q.dietary ?? null,
        tag: q.tag ?? null,
        maxPriceLevel: q.maxPriceLevel ?? null,
        minRating: q.minRating ?? null,
        maxVisitMinutes: q.maxVisitMinutes ?? null,
        search: searchQuery ?? null,
      },
      origin,
      totalMatched: scored.length,
      recommendations: scored.slice(0, q.limit),
    };
  }

  async findBySlug(slug: string, lang: Lang = 'en') {
    const restaurant = await this.prisma.restaurant.findFirst({
      where: { slug, published: true },
      include: restaurantWithCity,
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const otherRows = await this.prisma.restaurant.findMany({
      where: { published: true, id: { not: restaurant.id } },
      include: restaurantWithCity,
      orderBy: defaultOrder,
    });

    const origin: GeoOrigin = {
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
      name: pick(lang, restaurant.nameEn, restaurant.nameHy),
      kind: 'coordinates',
    };

    const more = otherRows
      .map((other) => this.toListItem(other, lang, origin))
      .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
      .slice(0, 6);

    return {
      ...this.toListItem(restaurant, lang),
      more,
    };
  }
}
