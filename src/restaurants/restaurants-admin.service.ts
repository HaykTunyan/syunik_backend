import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateRestaurantDto,
  QueryAdminRestaurantsDto,
  UpdateRestaurantDto,
} from './dto/restaurant-admin.dto.js';
import {
  matchesRestaurantFilters,
  normalizeTokens,
  restaurantWithCity,
} from './restaurants.helpers.js';

@Injectable()
export class RestaurantsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(q: QueryAdminRestaurantsDto) {
    const where: Prisma.RestaurantWhereInput = {
      ...(q.city && { city: { slug: q.city.trim().toLowerCase() } }),
      ...(q.published !== undefined && { published: q.published }),
    };

    const rows = await this.prisma.restaurant.findMany({
      where,
      include: restaurantWithCity,
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    if (!q.q) return rows;
    return rows.filter((r) => matchesRestaurantFilters(r, { q: q.q }));
  }

  async findById(id: number) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: restaurantWithCity,
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }

  async create(dto: CreateRestaurantDto) {
    await this.ensureCityExists(dto.cityId);

    const existingSlug = await this.prisma.restaurant.findUnique({
      where: { slug: dto.slug },
      select: { id: true },
    });
    if (existingSlug) {
      throw new ConflictException(`Restaurant slug "${dto.slug}" already exists.`);
    }

    return this.prisma.restaurant.create({
      data: {
        slug: dto.slug,
        nameEn: dto.nameEn,
        nameHy: dto.nameHy,
        shortEn: dto.shortEn,
        shortHy: dto.shortHy,
        descriptionEn: dto.descriptionEn,
        descriptionHy: dto.descriptionHy,
        cuisineEn: dto.cuisineEn,
        cuisineHy: dto.cuisineHy,
        cuisines: normalizeTokens(dto.cuisines) ?? [],
        dietaryOptions: normalizeTokens(dto.dietaryOptions) ?? [],
        tags: normalizeTokens(dto.tags) ?? [],
        signatureDishesEn: dto.signatureDishesEn ?? [],
        signatureDishesHy: dto.signatureDishesHy ?? [],
        addressEn: dto.addressEn,
        addressHy: dto.addressHy,
        streetEn: dto.streetEn,
        streetHy: dto.streetHy,
        regionEn: dto.regionEn ?? 'Syunik',
        regionHy: dto.regionHy ?? 'Սյունիք',
        phone: dto.phone,
        website: dto.website,
        instagram: dto.instagram,
        bookingUrl: dto.bookingUrl,
        menuUrl: dto.menuUrl,
        image: dto.image,
        images: dto.images ?? [],
        openingHours: dto.openingHours as Prisma.InputJsonValue | undefined,
        openingHoursEn: dto.openingHoursEn,
        openingHoursHy: dto.openingHoursHy,
        cityId: dto.cityId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        priceLevel: dto.priceLevel ?? 2,
        priceRange: dto.priceRange,
        averageCheckAmd: dto.averageCheckAmd,
        rating: dto.rating,
        reviewCount: dto.reviewCount ?? 0,
        visitMinutes: dto.visitMinutes ?? 60,
        featured: dto.featured ?? dto.isFeatured ?? false,
        sortOrder: dto.sortOrder ?? 0,
        published: dto.published ?? dto.isActive ?? true,
      },
      include: restaurantWithCity,
    });
  }

  async update(id: number, dto: UpdateRestaurantDto) {
    const existing = await this.findById(id);

    if (dto.cityId !== undefined) {
      await this.ensureCityExists(dto.cityId);
    }

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      const slugTaken = await this.prisma.restaurant.findUnique({
        where: { slug: dto.slug },
        select: { id: true },
      });
      if (slugTaken) {
        throw new ConflictException(`Restaurant slug "${dto.slug}" already exists.`);
      }
    }

    return this.prisma.restaurant.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.nameEn !== undefined && { nameEn: dto.nameEn }),
        ...(dto.nameHy !== undefined && { nameHy: dto.nameHy }),
        ...(dto.shortEn !== undefined && { shortEn: dto.shortEn }),
        ...(dto.shortHy !== undefined && { shortHy: dto.shortHy }),
        ...(dto.descriptionEn !== undefined && { descriptionEn: dto.descriptionEn }),
        ...(dto.descriptionHy !== undefined && { descriptionHy: dto.descriptionHy }),
        ...(dto.cuisineEn !== undefined && { cuisineEn: dto.cuisineEn }),
        ...(dto.cuisineHy !== undefined && { cuisineHy: dto.cuisineHy }),
        ...(dto.cuisines !== undefined && {
          cuisines: normalizeTokens(dto.cuisines),
        }),
        ...(dto.dietaryOptions !== undefined && {
          dietaryOptions: normalizeTokens(dto.dietaryOptions),
        }),
        ...(dto.tags !== undefined && {
          tags: normalizeTokens(dto.tags),
        }),
        ...(dto.signatureDishesEn !== undefined && {
          signatureDishesEn: dto.signatureDishesEn,
        }),
        ...(dto.signatureDishesHy !== undefined && {
          signatureDishesHy: dto.signatureDishesHy,
        }),
        ...(dto.addressEn !== undefined && { addressEn: dto.addressEn }),
        ...(dto.addressHy !== undefined && { addressHy: dto.addressHy }),
        ...(dto.streetEn !== undefined && { streetEn: dto.streetEn }),
        ...(dto.streetHy !== undefined && { streetHy: dto.streetHy }),
        ...(dto.regionEn !== undefined && { regionEn: dto.regionEn }),
        ...(dto.regionHy !== undefined && { regionHy: dto.regionHy }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.instagram !== undefined && { instagram: dto.instagram }),
        ...(dto.bookingUrl !== undefined && { bookingUrl: dto.bookingUrl }),
        ...(dto.menuUrl !== undefined && { menuUrl: dto.menuUrl }),
        ...(dto.image !== undefined && { image: dto.image }),
        ...(dto.images !== undefined && { images: dto.images }),
        ...(dto.openingHours !== undefined && {
          openingHours: dto.openingHours as Prisma.InputJsonValue,
        }),
        ...(dto.openingHoursEn !== undefined && {
          openingHoursEn: dto.openingHoursEn,
        }),
        ...(dto.openingHoursHy !== undefined && {
          openingHoursHy: dto.openingHoursHy,
        }),
        ...(dto.cityId !== undefined && { cityId: dto.cityId }),
        ...(dto.latitude !== undefined && { latitude: dto.latitude }),
        ...(dto.longitude !== undefined && { longitude: dto.longitude }),
        ...(dto.priceLevel !== undefined && { priceLevel: dto.priceLevel }),
        ...(dto.priceRange !== undefined && { priceRange: dto.priceRange }),
        ...(dto.averageCheckAmd !== undefined && {
          averageCheckAmd: dto.averageCheckAmd,
        }),
        ...(dto.rating !== undefined && { rating: dto.rating }),
        ...(dto.reviewCount !== undefined && { reviewCount: dto.reviewCount }),
        ...(dto.visitMinutes !== undefined && { visitMinutes: dto.visitMinutes }),
        ...((dto.featured ?? dto.isFeatured) !== undefined && {
          featured: dto.featured ?? dto.isFeatured,
        }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        ...((dto.published ?? dto.isActive) !== undefined && {
          published: dto.published ?? dto.isActive,
        }),
      },
      include: restaurantWithCity,
    });
  }

  async remove(id: number) {
    await this.findById(id);
    return this.prisma.restaurant.delete({
      where: { id },
      include: restaurantWithCity,
    });
  }

  private async ensureCityExists(cityId: number) {
    const city = await this.prisma.city.findUnique({
      where: { id: cityId },
      select: { id: true },
    });
    if (!city) {
      throw new BadRequestException(`City with id ${cityId} does not exist.`);
    }
  }
}
