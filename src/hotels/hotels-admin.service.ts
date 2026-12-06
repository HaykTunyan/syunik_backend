import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  CreateHotelDto,
  QueryAdminHotelsDto,
  UpdateHotelDto,
} from './dto/hotel-admin.dto.js';
import {
  hotelWithCity,
  matchesHotelFilters,
  normalizeTokens,
} from './hotels.helpers.js';

@Injectable()
export class HotelsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(q: QueryAdminHotelsDto) {
    const where: Prisma.HotelWhereInput = {
      ...(q.city && { city: { slug: q.city.trim().toLowerCase() } }),
      ...(q.published !== undefined && { published: q.published }),
      ...(q.propertyType && { propertyType: q.propertyType }),
    };

    const rows = await this.prisma.hotel.findMany({
      where,
      include: hotelWithCity,
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    if (!q.q) return rows;
    return rows.filter((h) => matchesHotelFilters(h, { q: q.q }));
  }

  async findById(id: number) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: hotelWithCity,
    });
    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }
    return hotel;
  }

  async create(dto: CreateHotelDto) {
    await this.ensureCityExists(dto.cityId);

    if (dto.priceTo < dto.priceFrom) {
      throw new BadRequestException(
        'priceTo must be greater than or equal to priceFrom.',
      );
    }

    const existingSlug = await this.prisma.hotel.findUnique({
      where: { slug: dto.slug },
      select: { id: true },
    });
    if (existingSlug) {
      throw new ConflictException(`Hotel slug "${dto.slug}" already exists.`);
    }

    return this.prisma.hotel.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        nameHy: dto.nameHy,
        shortEn: dto.shortEn,
        shortHy: dto.shortHy,
        descriptionEn: dto.descriptionEn,
        descriptionHy: dto.descriptionHy,
        stars: dto.stars ?? 4,
        propertyType: dto.propertyType ?? 'HOTEL',
        address: dto.address,
        addressHy: dto.addressHy,
        streetEn: dto.streetEn,
        streetHy: dto.streetHy,
        regionEn: dto.regionEn ?? 'Syunik',
        regionHy: dto.regionHy ?? 'Սյունիք',
        phone: dto.phone,
        email: dto.email,
        website: dto.website,
        instagram: dto.instagram,
        bookingUrl: dto.bookingUrl,
        image: dto.image,
        images: dto.images ?? [],
        cityId: dto.cityId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        priceFrom: dto.priceFrom,
        priceTo: dto.priceTo,
        currency: dto.currency ?? 'USD',
        score: dto.score,
        reviewCount: dto.reviewCount ?? 0,
        amenitiesEn: dto.amenitiesEn ?? [],
        amenitiesHy: dto.amenitiesHy ?? [],
        tags: normalizeTokens(dto.tags) ?? [],
        checkInTime: dto.checkInTime,
        checkOutTime: dto.checkOutTime,
        roomsCount: dto.roomsCount,
        featured: dto.featured ?? dto.isFeatured ?? false,
        sortOrder: dto.sortOrder ?? 0,
        published: dto.published ?? dto.isActive ?? true,
      },
      include: hotelWithCity,
    });
  }

  async update(id: number, dto: UpdateHotelDto) {
    const existing = await this.findById(id);

    if (dto.cityId !== undefined) {
      await this.ensureCityExists(dto.cityId);
    }

    const nextPriceFrom = dto.priceFrom ?? existing.priceFrom;
    const nextPriceTo = dto.priceTo ?? existing.priceTo;
    if (nextPriceTo < nextPriceFrom) {
      throw new BadRequestException(
        'priceTo must be greater than or equal to priceFrom.',
      );
    }

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      const slugTaken = await this.prisma.hotel.findUnique({
        where: { slug: dto.slug },
        select: { id: true },
      });
      if (slugTaken) {
        throw new ConflictException(`Hotel slug "${dto.slug}" already exists.`);
      }
    }

    return this.prisma.hotel.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.nameHy !== undefined && { nameHy: dto.nameHy }),
        ...(dto.shortEn !== undefined && { shortEn: dto.shortEn }),
        ...(dto.shortHy !== undefined && { shortHy: dto.shortHy }),
        ...(dto.descriptionEn !== undefined && { descriptionEn: dto.descriptionEn }),
        ...(dto.descriptionHy !== undefined && { descriptionHy: dto.descriptionHy }),
        ...(dto.stars !== undefined && { stars: dto.stars }),
        ...(dto.propertyType !== undefined && { propertyType: dto.propertyType }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.addressHy !== undefined && { addressHy: dto.addressHy }),
        ...(dto.streetEn !== undefined && { streetEn: dto.streetEn }),
        ...(dto.streetHy !== undefined && { streetHy: dto.streetHy }),
        ...(dto.regionEn !== undefined && { regionEn: dto.regionEn }),
        ...(dto.regionHy !== undefined && { regionHy: dto.regionHy }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.instagram !== undefined && { instagram: dto.instagram }),
        ...(dto.bookingUrl !== undefined && { bookingUrl: dto.bookingUrl }),
        ...(dto.image !== undefined && { image: dto.image }),
        ...(dto.images !== undefined && { images: dto.images }),
        ...(dto.cityId !== undefined && { cityId: dto.cityId }),
        ...(dto.latitude !== undefined && { latitude: dto.latitude }),
        ...(dto.longitude !== undefined && { longitude: dto.longitude }),
        ...(dto.priceFrom !== undefined && { priceFrom: dto.priceFrom }),
        ...(dto.priceTo !== undefined && { priceTo: dto.priceTo }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.score !== undefined && { score: dto.score }),
        ...(dto.reviewCount !== undefined && { reviewCount: dto.reviewCount }),
        ...(dto.amenitiesEn !== undefined && { amenitiesEn: dto.amenitiesEn }),
        ...(dto.amenitiesHy !== undefined && { amenitiesHy: dto.amenitiesHy }),
        ...(dto.tags !== undefined && { tags: normalizeTokens(dto.tags) }),
        ...(dto.checkInTime !== undefined && { checkInTime: dto.checkInTime }),
        ...(dto.checkOutTime !== undefined && { checkOutTime: dto.checkOutTime }),
        ...(dto.roomsCount !== undefined && { roomsCount: dto.roomsCount }),
        ...((dto.featured ?? dto.isFeatured) !== undefined && {
          featured: dto.featured ?? dto.isFeatured,
        }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        ...((dto.published ?? dto.isActive) !== undefined && {
          published: dto.published ?? dto.isActive,
        }),
      },
      include: hotelWithCity,
    });
  }

  async remove(id: number) {
    await this.findById(id);
    return this.prisma.hotel.delete({
      where: { id },
      include: hotelWithCity,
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
