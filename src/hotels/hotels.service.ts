import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { estimateDriveMinutes, haversineKm } from '../common/geo.js';
import { Lang, pick, pickList, pickOpt } from '../common/lang.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  QueryHotelMarkersDto,
  QueryHotelsDto,
  QueryNearbyHotelsDto,
  RecommendHotelsDto,
} from './dto/hotel.dto.js';
import {
  hotelWithCity,
  matchesHotelFilters,
  type HotelWithCity,
} from './hotels.helpers.js';

export interface HotelGeoOrigin {
  latitude: number;
  longitude: number;
  name?: string;
  kind?: 'coordinates' | 'city' | 'place';
}

const defaultOrder: Prisma.HotelOrderByWithRelationInput[] = [
  { featured: 'desc' },
  { score: 'desc' },
  { sortOrder: 'asc' },
  { id: 'asc' },
];

@Injectable()
export class HotelsService {
  constructor(private readonly prisma: PrismaService) {}

  private toListItem(
    h: HotelWithCity,
    lang: Lang,
    origin?: HotelGeoOrigin | null,
  ) {
    const hasCoords = h.latitude !== null && h.longitude !== null;
    const distanceKm =
      origin && hasCoords
        ? haversineKm(origin.latitude, origin.longitude, h.latitude!, h.longitude!)
        : undefined;
    const images = h.images.length ? h.images : h.image ? [h.image] : [];

    return {
      id: h.id,
      slug: h.slug ?? String(h.id),
      name: pick(lang, h.name, h.nameHy),
      short: pickOpt(lang, h.shortEn, h.shortHy),
      description: pickOpt(lang, h.descriptionEn, h.descriptionHy),
      propertyType: h.propertyType,
      stars: h.stars,
      score: h.score,
      rating: h.score,
      reviewCount: h.reviewCount,
      priceFrom: h.priceFrom,
      priceTo: h.priceTo,
      currency: h.currency,
      priceRange: `${h.priceFrom}-${h.priceTo} ${h.currency}`,
      amenities: pickList(lang, h.amenitiesEn, h.amenitiesHy),
      tags: h.tags,
      region: pick(lang, h.regionEn, h.regionHy),
      city: {
        slug: h.city.slug,
        name: pick(lang, h.city.nameEn, h.city.nameHy),
      },
      street: pickOpt(lang, h.streetEn, h.streetHy),
      address: pick(lang, h.address, h.addressHy),
      phone: h.phone,
      email: h.email,
      website: h.website,
      instagram: h.instagram,
      bookingUrl: h.bookingUrl,
      image: h.image ?? images[0] ?? null,
      images,
      checkInTime: h.checkInTime,
      checkOutTime: h.checkOutTime,
      roomsCount: h.roomsCount,
      featured: h.featured,
      isFeatured: h.featured,
      isActive: h.published,
      latitude: h.latitude,
      longitude: h.longitude,
      ...(distanceKm !== undefined && {
        distanceKm,
        distanceMeters: Math.round(distanceKm * 1000),
        estimatedDriveMinutes: estimateDriveMinutes(distanceKm),
      }),
    };
  }

  private buildBaseWhere(filters: {
    city?: string;
    propertyType?: string;
    stars?: number;
    minStars?: number;
    minScore?: number;
    minRating?: number;
    featured?: boolean;
  }): Prisma.HotelWhereInput {
    const minScore = filters.minScore ?? filters.minRating;
    const starsFilter: Prisma.IntFilter | undefined =
      filters.stars !== undefined
        ? { equals: filters.stars }
        : filters.minStars !== undefined
          ? { gte: filters.minStars }
          : undefined;

    return {
      published: true,
      ...(filters.city && {
        city: { slug: filters.city.trim().toLowerCase() },
      }),
      ...(filters.propertyType && { propertyType: filters.propertyType }),
      ...(starsFilter && { stars: starsFilter }),
      ...(minScore !== undefined && { score: { gte: minScore } }),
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
  }): Promise<HotelGeoOrigin | null> {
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

  async findAll(q: QueryHotelsDto) {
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

    const origin: HotelGeoOrigin | null = coords
      ? { latitude: coords.latitude, longitude: coords.longitude, kind: 'coordinates' }
      : null;

    const rows = await this.prisma.hotel.findMany({
      where: this.buildBaseWhere(q),
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    let items = rows
      .filter((h) =>
        matchesHotelFilters(h, {
          amenity: q.amenity,
          tag: q.tag,
          q: searchQuery,
          minPrice: q.minPrice,
          maxPrice: q.maxPrice,
        }),
      )
      .map((h) => this.toListItem(h, q.lang, origin));

    if (origin && radiusKm !== undefined) {
      items = items.filter(
        (item) => item.distanceKm !== undefined && item.distanceKm <= radiusKm,
      );
    }

    switch (effectiveSort) {
      case 'score':
      case 'rating':
        items.sort(
          (a, b) => b.score - a.score || b.reviewCount - a.reviewCount,
        );
        break;
      case 'price_asc':
        items.sort((a, b) => a.priceFrom - b.priceFrom || b.score - a.score);
        break;
      case 'price_desc':
        items.sort((a, b) => b.priceTo - a.priceTo || b.score - a.score);
        break;
      case 'stars_desc':
        items.sort((a, b) => b.stars - a.stars || b.score - a.score);
        break;
      case 'distance':
      case 'nearest':
        items.sort(
          (a, b) =>
            (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) ||
            b.score - a.score,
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

  async markers(q: QueryHotelMarkersDto) {
    const where: Prisma.HotelWhereInput = {
      ...this.buildBaseWhere(q),
      latitude: {
        not: null,
        ...(q.minLat !== undefined && { gte: q.minLat }),
        ...(q.maxLat !== undefined && { lte: q.maxLat }),
      },
      longitude: {
        not: null,
        ...(q.minLng !== undefined && { gte: q.minLng }),
        ...(q.maxLng !== undefined && { lte: q.maxLng }),
      },
    };

    const rows = await this.prisma.hotel.findMany({
      where,
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    return rows
      .filter((h) => matchesHotelFilters(h, { maxPrice: q.maxPrice }))
      .map((h) => ({
        type: 'hotel' as const,
        id: h.id,
        slug: h.slug ?? String(h.id),
        name: pick(q.lang, h.name, h.nameHy),
        propertyType: h.propertyType,
        stars: h.stars,
        score: h.score,
        priceFrom: h.priceFrom,
        priceTo: h.priceTo,
        currency: h.currency,
        image: h.image ?? h.images[0] ?? null,
        featured: h.featured,
        city: {
          slug: h.city.slug,
          name: pick(q.lang, h.city.nameEn, h.city.nameHy),
        },
        latitude: h.latitude,
        longitude: h.longitude,
      }));
  }

  async findNearby(q: QueryNearbyHotelsDto) {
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

    const rows = await this.prisma.hotel.findMany({
      where: {
        ...this.buildBaseWhere({
          propertyType: q.propertyType,
          minStars: q.minStars,
          minScore: q.minScore,
        }),
        latitude: { not: null },
        longitude: { not: null },
      },
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    const hotels = rows
      .filter((h) =>
        matchesHotelFilters(h, {
          amenity: q.amenity,
          tag: q.tag,
          maxPrice: q.maxPrice,
        }),
      )
      .map((h) => this.toListItem(h, q.lang, origin))
      .filter(
        (item) => item.distanceKm !== undefined && item.distanceKm <= radiusKm,
      )
      .sort(
        (a, b) =>
          (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) ||
          b.score - a.score,
      )
      .slice(0, q.limit);

    return {
      origin,
      radiusKm,
      count: hotels.length,
      hotels,
    };
  }

  async getFilters(lang: Lang) {
    const rows = await this.prisma.hotel.findMany({
      where: { published: true },
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    const cityMap = new Map<string, { slug: string; name: string; count: number }>();
    const propertyTypes = new Set<string>();
    const stars = new Set<number>();
    const tags = new Set<string>();
    const amenities = new Set<string>();
    let minPrice = Infinity;
    let maxPrice = 0;

    for (const h of rows) {
      const existing = cityMap.get(h.city.slug);
      if (existing) {
        existing.count += 1;
      } else {
        cityMap.set(h.city.slug, {
          slug: h.city.slug,
          name: pick(lang, h.city.nameEn, h.city.nameHy),
          count: 1,
        });
      }

      propertyTypes.add(h.propertyType);
      stars.add(h.stars);
      for (const t of h.tags) tags.add(t);
      for (const a of pickList(lang, h.amenitiesEn, h.amenitiesHy)) amenities.add(a);
      if (h.priceFrom < minPrice) minPrice = h.priceFrom;
      if (h.priceTo > maxPrice) maxPrice = h.priceTo;
    }

    return {
      totalHotels: rows.length,
      cities: [...cityMap.values()],
      propertyTypes: [...propertyTypes].sort(),
      stars: [...stars].sort((a, b) => a - b),
      tags: [...tags].sort(),
      amenities: [...amenities].sort(),
      priceRange: {
        min: Number.isFinite(minPrice) ? minPrice : 0,
        max: maxPrice,
        currency: 'USD',
      },
    };
  }

  async recommend(q: RecommendHotelsDto) {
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

    const rows = await this.prisma.hotel.findMany({
      where: this.buildBaseWhere({
        ...(filterByCity && { city: q.city }),
        propertyType: q.propertyType,
        minStars: q.minStars,
        minScore: q.minScore,
      }),
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    const radiusLimit =
      explicitRadiusKm ?? (q.place || hasCoords ? 40 : undefined);

    const scored = rows
      .filter((h) =>
        matchesHotelFilters(h, {
          amenity: q.amenity,
          tag: q.tag,
          q: searchQuery,
          maxPrice: q.maxPrice,
        }),
      )
      .map((h) => {
        const base = this.toListItem(h, q.lang, origin);
        const distanceKm = base.distanceKm;
        if (
          radiusLimit !== undefined &&
          distanceKm !== undefined &&
          distanceKm > radiusLimit
        ) {
          return null;
        }

        const matchReasons: string[] = [];
        let rankScore = h.score;

        if (h.featured) {
          rankScore += 1.5;
          matchReasons.push(q.lang === 'hy' ? 'Առաջարկվող հյուրանոց' : 'Featured stay in Syunik');
        }
        if (h.score >= 9.0) {
          matchReasons.push(
            q.lang === 'hy'
              ? `Գերազանց գնահատական (${h.score}/10)`
              : `Top guest rating (${h.score}/10)`,
          );
        }
        if (q.propertyType) {
          rankScore += 1.5;
          matchReasons.push(
            q.lang === 'hy'
              ? `Տեսակը՝ ${h.propertyType}`
              : `Property type: ${h.propertyType}`,
          );
        }
        if (q.amenity) {
          rankScore += 2;
          matchReasons.push(
            q.lang === 'hy'
              ? `Հարմարություն՝ ${q.amenity}`
              : `Includes amenity: ${q.amenity}`,
          );
        }
        if (q.tag) {
          rankScore += 1.5;
          matchReasons.push(
            q.lang === 'hy' ? `Հատկանիշ՝ ${q.tag}` : `Matches feature: ${q.tag}`,
          );
        }
        if (q.maxPrice !== undefined) {
          rankScore += 1;
          matchReasons.push(
            q.lang === 'hy'
              ? `Մատչելի գին (${h.priceFrom}-${h.priceTo} ${h.currency})`
              : `Within budget (${h.priceFrom}-${h.priceTo} ${h.currency})`,
          );
        }
        if (distanceKm !== undefined && origin) {
          rankScore += Math.max(0, 5 - distanceKm / 6);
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

        const topAmenities = base.amenities.slice(0, 3).join(', ');
        const summaryParts = [
          `${base.name} (${base.city.name})`,
          `${base.stars}★ ${base.propertyType}`,
          `Score ${base.score}/10`,
          `${base.priceFrom}-${base.priceTo} ${base.currency}/night`,
          distanceKm !== undefined ? `${distanceKm} km away` : undefined,
          topAmenities ? `Amenities: ${topAmenities}` : undefined,
        ].filter(Boolean);

        return {
          ...base,
          rankScore: Math.round(rankScore * 100) / 100,
          matchReasons,
          summary: summaryParts.join(' · '),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort(
        (a, b) =>
          b.rankScore - a.rankScore ||
          (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
      );

    return {
      query: {
        lang: q.lang,
        city: q.city ?? null,
        place: q.place ?? null,
        propertyType: q.propertyType ?? null,
        minStars: q.minStars ?? null,
        minScore: q.minScore ?? null,
        maxPrice: q.maxPrice ?? null,
        amenity: q.amenity ?? null,
        tag: q.tag ?? null,
        search: searchQuery ?? null,
      },
      origin,
      totalMatched: scored.length,
      recommendations: scored.slice(0, q.limit),
    };
  }

  async findBySlug(slug: string, lang: Lang = 'en') {
    const isNumericId = /^\d+$/.test(slug);
    const hotel = await this.prisma.hotel.findFirst({
      where: {
        published: true,
        ...(isNumericId
          ? { OR: [{ slug }, { id: Number(slug) }] }
          : { slug }),
      },
      include: hotelWithCity,
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    const otherRows = await this.prisma.hotel.findMany({
      where: { published: true, id: { not: hotel.id } },
      include: hotelWithCity,
      orderBy: defaultOrder,
    });

    const origin: HotelGeoOrigin | null =
      hotel.latitude !== null && hotel.longitude !== null
        ? {
            latitude: hotel.latitude,
            longitude: hotel.longitude,
            name: pick(lang, hotel.name, hotel.nameHy),
            kind: 'coordinates',
          }
        : null;

    const more = otherRows
      .map((other) => this.toListItem(other, lang, origin))
      .sort((a, b) => {
        if (origin && a.distanceKm !== undefined && b.distanceKm !== undefined) {
          return a.distanceKm - b.distanceKm;
        }
        if (a.city.slug === hotel.city.slug && b.city.slug !== hotel.city.slug) {
          return -1;
        }
        if (b.city.slug === hotel.city.slug && a.city.slug !== hotel.city.slug) {
          return 1;
        }
        return b.score - a.score;
      })
      .slice(0, 6);

    return {
      ...this.toListItem(hotel, lang),
      more,
    };
  }
}
