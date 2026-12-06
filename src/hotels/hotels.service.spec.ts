import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  QueryHotelMarkersDto,
  QueryHotelsDto,
  QueryNearbyHotelsDto,
  RecommendHotelsDto,
} from './dto/hotel.dto.js';
import { HotelsService } from './hotels.service.js';

const mockHotels = [
  {
    id: 1,
    slug: 'syunik-hotel-kapan',
    name: 'Syunik Hotel Kapan',
    nameHy: 'Սյունիք հյուրանոց Կապան',
    shortEn: 'Modern flagship hotel in Kapan',
    shortHy: 'Ժամանակակից հյուրանոց Կապանում',
    descriptionEn: 'Spacious suites with sauna and fitness center.',
    descriptionHy: 'Ընդարձակ համարներ սաունայով և մարզասրահով։',
    stars: 4,
    propertyType: 'HOTEL',
    address: '1A Aram Manukyan St, Kapan',
    addressHy: 'Արամ Մանուկյան 1Ա, Կապան',
    streetEn: '1A Aram Manukyan St',
    streetHy: 'Արամ Մանուկյան 1Ա',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 285 2-88-88',
    email: null,
    website: null,
    instagram: null,
    bookingUrl: 'https://booking.example.am/syunik',
    image: 'https://example.com/syunik.jpg',
    images: ['https://example.com/syunik.jpg'],
    cityId: 1,
    latitude: 39.2082,
    longitude: 46.4071,
    priceFrom: 60,
    priceTo: 95,
    currency: 'USD',
    score: 9.3,
    reviewCount: 284,
    amenitiesEn: ['Modern fitness center', 'Hot tub & sauna'],
    amenitiesHy: ['Ժամանակակից մարզասրահ', 'Ջակուզի և սաունա'],
    tags: ['spa', 'mountain-view', 'wifi'],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    roomsCount: 36,
    featured: true,
    sortOrder: 0,
    published: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    city: {
      id: 1,
      slug: 'kapan',
      nameEn: 'Kapan',
      nameHy: 'Կապան',
      latitude: 39.2075,
      longitude: 46.4058,
    },
  },
  {
    id: 2,
    slug: 'halidzor-canyon-lodge',
    name: 'Halidzor Canyon Eco Lodge',
    nameHy: 'Հալիձոր կիրճ էկո լոջ',
    shortEn: 'Cliffside lodge overlooking Vorotan Canyon',
    shortHy: 'Որոտանի կիրճին նայող էկո լոջ',
    descriptionEn: 'Steps from Wings of Tatev tramway station.',
    descriptionHy: 'Մոտ է «ՏաԹևեր» ճոպանուղուն։',
    stars: 4,
    propertyType: 'RESORT',
    address: 'Halidzor Village Road, Tatev Area',
    addressHy: 'Հալիձոր գյուղի ճանապարհ',
    streetEn: 'Halidzor Village Road',
    streetHy: 'Հալիձոր գյուղի ճանապարհ',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 93 41-88-20',
    email: null,
    website: null,
    instagram: null,
    bookingUrl: null,
    image: 'https://example.com/halidzor.jpg',
    images: ['https://example.com/halidzor.jpg'],
    cityId: 2,
    latitude: 39.4158,
    longitude: 46.2951,
    priceFrom: 80,
    priceTo: 135,
    currency: 'USD',
    score: 9.3,
    reviewCount: 132,
    amenitiesEn: ['Vorotan canyon views', 'Free Wi-Fi & parking'],
    amenitiesHy: ['Որոտանի կիրճի տեսարան', 'Անվճար Wi-Fi և կայանատեղի'],
    tags: ['mountain-view', 'eco-friendly', 'near-attraction'],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    roomsCount: 16,
    featured: true,
    sortOrder: 1,
    published: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    city: {
      id: 2,
      slug: 'goris',
      nameEn: 'Goris',
      nameHy: 'Գորիս',
      latitude: 39.5081,
      longitude: 46.3358,
    },
  },
  {
    id: 3,
    slug: 'meghri-garden-guesthouse',
    name: 'Meghri Orchard Boutique Guesthouse',
    nameHy: 'Մեղրու այգի հյուրատուն',
    shortEn: 'Sunlit garden guesthouse in Meghri',
    shortHy: 'Արևոտ հյուրատուն Մեղրիում',
    descriptionEn: 'Pomegranate garden courtyard and orchard breakfast.',
    descriptionHy: 'Նռան այգով բակ և տնական նախաճաշ։',
    stars: 4,
    propertyType: 'GUESTHOUSE',
    address: '9 Adibekyan St, Meghri',
    addressHy: 'Ադիբեկյան 9, Մեղրի',
    streetEn: '9 Adibekyan St',
    streetHy: 'Ադիբեկյան 9',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 286 2-24-50',
    email: null,
    website: null,
    instagram: null,
    bookingUrl: null,
    image: 'https://example.com/meghri.jpg',
    images: ['https://example.com/meghri.jpg'],
    cityId: 5,
    latitude: 38.9012,
    longitude: 46.2421,
    priceFrom: 42,
    priceTo: 68,
    currency: 'USD',
    score: 9.2,
    reviewCount: 79,
    amenitiesEn: ['Pomegranate garden courtyard', 'Air conditioning'],
    amenitiesHy: ['Նռան այգով բակ', 'Օդորակիչ'],
    tags: ['garden', 'breakfast-included'],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    roomsCount: 9,
    featured: true,
    sortOrder: 0,
    published: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    city: {
      id: 5,
      slug: 'meghri',
      nameEn: 'Meghri',
      nameHy: 'Մեղրի',
      latitude: 38.9,
      longitude: 46.24,
    },
  },
];

describe('HotelsService', () => {
  let service: HotelsService;
  let prisma: {
    hotel: {
      findMany: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
    };
    city: {
      findFirst: ReturnType<typeof vi.fn>;
    };
    place: {
      findFirst: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      hotel: {
        findMany: vi.fn().mockResolvedValue(mockHotels),
        findFirst: vi.fn(),
      },
      city: {
        findFirst: vi.fn(),
      },
      place: {
        findFirst: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<HotelsService>(HotelsService);
  });

  it('lists paginated hotels localized in Armenian and filters by amenity & budget', async () => {
    const query = Object.assign(new QueryHotelsDto(), {
      lang: 'hy' as const,
      amenity: 'sauna',
      maxPrice: 70,
      page: 1,
      limit: 20,
    });

    const result = await service.findAll(query);

    expect(result.total).toBe(1);
    expect(result.items[0].slug).toBe('syunik-hotel-kapan');
    expect(result.items[0].name).toBe('Սյունիք հյուրանոց Կապան');
    expect(result.items[0].amenities).toContain('Ջակուզի և սաունա');
  });

  it('supports nearby radius filtering in meters on GET /hotels', async () => {
    const query = Object.assign(new QueryHotelsDto(), {
      lat: 38.902,
      lng: 46.244,
      radius: 5000,
    });

    const result = await service.findAll(query);

    expect(result.total).toBe(1);
    expect(result.items[0].slug).toBe('meghri-garden-guesthouse');
    expect(result.items[0].distanceMeters).toBeDefined();
  });

  it('rejects partial coordinates on list queries', async () => {
    const query = Object.assign(new QueryHotelsDto(), { lat: 39.2 });

    await expect(service.findAll(query)).rejects.toThrow(BadRequestException);
  });

  it('returns lightweight hotel map markers', async () => {
    const query = Object.assign(new QueryHotelMarkersDto(), { lang: 'en' as const });

    const markers = await service.markers(query);

    expect(markers).toHaveLength(3);
    expect(markers[0]).toMatchObject({
      type: 'hotel',
      slug: 'syunik-hotel-kapan',
      stars: 4,
      score: 9.3,
    });
  });

  it('finds nearby hotels near a place slug', async () => {
    prisma.place.findFirst.mockResolvedValue({
      slug: 'tatev-monastery',
      nameEn: 'Tatev Monastery',
      nameHy: 'Տաթևի վանք',
      latitude: 39.3842,
      longitude: 46.2503,
    });

    const query = Object.assign(new QueryNearbyHotelsDto(), {
      place: 'tatev-monastery',
      radiusKm: 10,
      limit: 5,
    });

    const result = await service.findNearby(query);

    expect(result.origin.kind).toBe('place');
    expect(result.count).toBe(1);
    expect(result.hotels[0].slug).toBe('halidzor-canyon-lodge');
  });

  it('returns structured hotel recommendations for AI and smart search', async () => {
    prisma.place.findFirst.mockResolvedValue({
      slug: 'tatev-monastery',
      nameEn: 'Tatev Monastery',
      nameHy: 'Տաթևի վանք',
      latitude: 39.3842,
      longitude: 46.2503,
    });

    const query = Object.assign(new RecommendHotelsDto(), {
      place: 'tatev-monastery',
      tag: 'eco-friendly',
      limit: 3,
    });

    const result = await service.recommend(query);

    expect(result.totalMatched).toBe(1);
    expect(result.recommendations[0].slug).toBe('halidzor-canyon-lodge');
    expect(result.recommendations[0].matchReasons.length).toBeGreaterThan(0);
    expect(result.recommendations[0].summary).toContain('Halidzor Canyon Eco Lodge');
  });

  it('returns filter facets for website and mobile', async () => {
    const filters = await service.getFilters('en');

    expect(filters.totalHotels).toBe(3);
    expect(filters.cities).toHaveLength(3);
    expect(filters.propertyTypes).toContain('GUESTHOUSE');
    expect(filters.priceRange).toEqual({ min: 42, max: 135, currency: 'USD' });
  });

  it('returns full hotel details with nearby stays on findBySlug', async () => {
    prisma.hotel.findFirst.mockResolvedValue(mockHotels[0]);

    const detail = await service.findBySlug('syunik-hotel-kapan', 'en');

    expect(detail).toMatchObject({
      id: 1,
      slug: 'syunik-hotel-kapan',
      name: 'Syunik Hotel Kapan',
      propertyType: 'HOTEL',
      stars: 4,
      score: 9.3,
      rating: 9.3,
      priceFrom: 60,
      priceTo: 95,
      priceRange: '60-95 USD',
      region: 'Syunik',
      street: '1A Aram Manukyan St',
      isFeatured: true,
      isActive: true,
    });
    expect(detail.more.length).toBeGreaterThan(0);
  });

  it('throws NotFoundException when hotel slug is missing', async () => {
    prisma.hotel.findFirst.mockResolvedValue(null);

    await expect(service.findBySlug('missing-hotel', 'en')).rejects.toThrow(
      NotFoundException,
    );
  });
});
