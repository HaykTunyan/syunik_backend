import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { Lang, pick, pickOpt } from '../common/lang.js';
import {
  GenerateTripPlanDto,
  QueryCuratedTripsDto,
  SaveTripDto,
} from './dto/trip.dto.js';
import { generateTripPlan } from './trips.engine.js';

@Injectable()
export class TripsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generates a custom route dynamically for any city, place, or coordinates in Syunik.
   */
  async generateTrip(dto: GenerateTripPlanDto) {
    const [places, cities] = await Promise.all([
      this.prisma.place.findMany({
        where: { published: true },
        include: {
          city: {
            include: {
              hotels: true,
            },
          },
        },
      }),
      this.prisma.city.findMany({
        where: { published: true },
        include: {
          hotels: true,
        },
      }),
    ]);

    if (!places.length) {
      throw new BadRequestException('No places available to generate a trip.');
    }

    return generateTripPlan(dto, places, cities, dto.lang ?? 'en');
  }

  /**
   * Saves a user-generated itinerary and returns a shareable code and URL.
   */
  async saveTrip(dto: SaveTripDto, userId?: number) {
    const randomSuffix = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();
    const shareCode = `TR-${Date.now().toString().slice(-4)}-${randomSuffix}`;

    const saved = await this.prisma.savedTrip.create({
      data: {
        shareCode,
        title: dto.title,
        timeAvailable: dto.timeAvailable,
        interests: dto.interests,
        pace: dto.pace ?? 'BALANCED',
        startName: dto.startName,
        startLatitude: dto.startLatitude ?? null,
        startLongitude: dto.startLongitude ?? null,
        totalDistanceKm: dto.totalDistanceKm,
        estimatedDurationMin: dto.estimatedDurationMin,
        itinerary: dto.itinerary as Prisma.InputJsonValue,
        userId: userId ?? null,
      },
    });

    return {
      id: saved.id,
      shareCode: saved.shareCode,
      shareUrl: `/trips/share/${saved.shareCode}`,
      title: saved.title,
      totalDistanceKm: saved.totalDistanceKm,
      estimatedDurationMin: saved.estimatedDurationMin,
      createdAt: saved.createdAt,
    };
  }

  /**
   * Retrieves a saved trip by its shareable code.
   */
  async getSharedTrip(shareCode: string) {
    const trip = await this.prisma.savedTrip.findUnique({
      where: { shareCode },
    });

    if (!trip) {
      throw new NotFoundException(`Trip with share code "${shareCode}" not found.`);
    }

    return trip;
  }

  /**
   * Returns curated trips/itineraries for Syunik cities.
   */
  async findCuratedTrips(query: QueryCuratedTripsDto) {
    const lang = query.lang ?? 'en';
    const where: Prisma.CuratedTripWhereInput = {
      published: true,
      ...(query.city && {
        city: { slug: query.city.trim().toLowerCase() },
      }),
      ...(query.timeAvailable && {
        timeAvailable: query.timeAvailable.trim().toUpperCase(),
      }),
      ...(query.interest && {
        interests: { has: query.interest.trim().toUpperCase() },
      }),
    };

    const trips = await this.prisma.curatedTrip.findMany({
      where,
      include: {
        city: {
          select: {
            slug: true,
            nameEn: true,
            nameHy: true,
          },
        },
        stops: {
          include: {
            place: {
              select: {
                id: true,
                slug: true,
                nameEn: true,
                nameHy: true,
                image: true,
                category: true,
                latitude: true,
                longitude: true,
              },
            },
          },
          orderBy: [{ dayNumber: 'asc' }, { stopOrder: 'asc' }],
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    return trips.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: pick(lang, t.titleEn, t.titleHy),
      subtitle: pickOpt(lang, t.subtitleEn, t.subtitleHy),
      description: pick(lang, t.descriptionEn, t.descriptionHy),
      image: t.image,
      timeAvailable: t.timeAvailable,
      durationHours: t.durationHours,
      distanceKm: t.distanceKm,
      interests: t.interests,
      city: t.city
        ? {
            slug: t.city.slug,
            name: pick(lang, t.city.nameEn, t.city.nameHy),
          }
        : null,
      featured: t.featured,
      stopsCount: t.stops.length,
    }));
  }

  /**
   * Retrieves full detail of a curated trip by its slug.
   */
  async findCuratedTripBySlug(slug: string, lang: Lang = 'en') {
    const trip = await this.prisma.curatedTrip.findUnique({
      where: { slug },
      include: {
        city: {
          select: {
            slug: true,
            nameEn: true,
            nameHy: true,
            heroImage: true,
          },
        },
        stops: {
          include: {
            place: {
              select: {
                id: true,
                slug: true,
                nameEn: true,
                nameHy: true,
                shortEn: true,
                shortHy: true,
                category: true,
                image: true,
                latitude: true,
                longitude: true,
              },
            },
          },
          orderBy: [{ dayNumber: 'asc' }, { stopOrder: 'asc' }],
        },
      },
    });

    if (!trip || !trip.published) {
      throw new NotFoundException(`Curated trip "${slug}" not found.`);
    }

    return {
      id: trip.id,
      slug: trip.slug,
      title: pick(lang, trip.titleEn, trip.titleHy),
      subtitle: pickOpt(lang, trip.subtitleEn, trip.subtitleHy),
      description: pick(lang, trip.descriptionEn, trip.descriptionHy),
      image: trip.image,
      timeAvailable: trip.timeAvailable,
      durationHours: trip.durationHours,
      distanceKm: trip.distanceKm,
      interests: trip.interests,
      city: trip.city
        ? {
            slug: trip.city.slug,
            name: pick(lang, trip.city.nameEn, trip.city.nameHy),
            heroImage: trip.city.heroImage,
          }
        : null,
      stops: trip.stops.map((s) => ({
        id: s.id,
        dayNumber: s.dayNumber,
        stopOrder: s.stopOrder,
        name:
          pickOpt(lang, s.customNameEn, s.customNameHy) ||
          (s.place ? pick(lang, s.place.nameEn, s.place.nameHy) : ''),
        note: pickOpt(lang, s.noteEn, s.noteHy),
        recommendedDurationMin: s.recommendedDurationMin,
        travelFromPrevious: {
          distanceKm: s.travelFromPrevKm,
          durationMin: s.travelFromPrevMin,
        },
        place: s.place
          ? {
              id: s.place.id,
              slug: s.place.slug,
              name: pick(lang, s.place.nameEn, s.place.nameHy),
              short: pick(lang, s.place.shortEn, s.place.shortHy),
              category: s.place.category,
              image: s.place.image,
              latitude: s.place.latitude,
              longitude: s.place.longitude,
            }
          : null,
      })),
    };
  }
}
