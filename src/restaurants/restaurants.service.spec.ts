import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  QueryNearbyRestaurantsDto,
  QueryRestaurantMarkersDto,
  QueryRestaurantsDto,
  RecommendRestaurantsDto,
} from './dto/restaurant.dto.js';
import { RestaurantsService } from './restaurants.service.js';

const mockRestaurants = [
  {
    id: 1,
    slug: 'takri-goris',
    nameEn: 'Takri Restaurant',
    nameHy: 'Թաքրի ռեստորան',
    shortEn: 'Authentic Goris hospitality',
    shortHy: 'Գորիսի ավանդական հյուրընկալություն',
    descriptionEn: 'Warm stone-house dining in central Goris.',
    descriptionHy: 'Ջերմ ռեստորան Գորիսի կենտրոնում։',
    cuisineEn: 'Traditional Armenian & Grill',
    cuisineHy: 'Հայկական խոհանոց',
    cuisines: ['armenian', 'grill'],
    dietaryOptions: ['vegetarian'],
    tags: ['traditional', 'family-friendly'],
    signatureDishesEn: ['Goris Khingali', 'Wood-Fired Khorovats'],
    signatureDishesHy: ['Գորիսյան խինկալի', 'Խորոված'],
    addressEn: '26 Mashtots St, Goris',
    addressHy: 'Մաշտոցի 26, Գորիս',
    streetEn: '26 Mashtots St',
    streetHy: 'Մաշտոցի 26',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 284 2-44-11',
    website: 'https://takri.example.am',
    instagram: 'https://instagram.com/takri.goris',
    bookingUrl: null,
    menuUrl: null,
    image: 'https://example.com/takri.jpg',
    images: ['https://example.com/takri.jpg'],
    openingHours: { daily: '10:00-23:00' },
    openingHoursEn: 'Daily, 10:00 - 23:00',
    openingHoursHy: 'Ամեն օր, 10:00 - 23:00',
    cityId: 2,
    latitude: 39.5094,
    longitude: 46.3389,
    priceLevel: 2,
    priceRange: '$$',
    averageCheckAmd: 6500,
    rating: 4.8,
    reviewCount: 214,
    visitMinutes: 75,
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
    id: 2,
    slug: 'tatev-gorge-terrace',
    nameEn: 'Tatev Gorge Terrace',
    nameHy: 'Տաթևի կիրճ տեռաս',
    shortEn: 'Cliffside dining near Tatev',
    shortHy: 'Տեսարանով ռեստորան Տաթևի մոտ',
    descriptionEn: 'Overlooking the Vorotan canyon.',
    descriptionHy: 'Որոտանի կիրճին նայող տեռաս։',
    cuisineEn: 'Armenian & Trout',
    cuisineHy: 'Հայկական և ձկնային',
    cuisines: ['armenian', 'seafood'],
    dietaryOptions: ['vegetarian', 'gluten-free'],
    tags: ['scenic-view', 'outdoor-seating'],
    signatureDishesEn: ['Grilled Trout', 'Zhingyalov Hats'],
    signatureDishesHy: ['Խորոված իշխան', 'Ժենգյալով հաց'],
    addressEn: 'Halidzor - Tatev Highway',
    addressHy: 'Հալիձոր - Տաթև խճուղի',
    streetEn: 'Halidzor - Tatev Highway',
    streetHy: 'Հալիձոր - Տաթև խճուղի',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 94 55-12-30',
    website: null,
    instagram: null,
    bookingUrl: null,
    menuUrl: null,
    image: 'https://example.com/tatev.jpg',
    images: ['https://example.com/tatev.jpg'],
    openingHours: { daily: '09:30-21:30' },
    openingHoursEn: 'Daily, 09:30 - 21:30',
    openingHoursHy: 'Ամեն օր, 09:30 - 21:30',
    cityId: 2,
    latitude: 39.3915,
    longitude: 46.2564,
    priceLevel: 2,
    priceRange: '$$',
    averageCheckAmd: 7000,
    rating: 4.7,
    reviewCount: 168,
    visitMinutes: 60,
    featured: true,
    sortOrder: 2,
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
    slug: 'meghri-pomegranate-orchard',
    nameEn: 'Meghri Pomegranate Orchard',
    nameHy: 'Մեղրու նռան այգի',
    shortEn: 'Orchard dining in Meghri',
    shortHy: 'Այգու խոհանոց Մեղրիում',
    descriptionEn: 'Fresh lavash, pomegranate chicken, and figs.',
    descriptionHy: 'Թարմ լավաշ և նռան սոուսով հավ։',
    cuisineEn: 'Southern Armenian',
    cuisineHy: 'Հարավային հայկական',
    cuisines: ['armenian', 'bakery'],
    dietaryOptions: ['vegetarian', 'vegan'],
    tags: ['outdoor-seating'],
    signatureDishesEn: ['Tonir Lavash', 'Pomegranate Chicken'],
    signatureDishesHy: ['Թոնրի լավաշ', 'Նռան սոուսով հավ'],
    addressEn: '5 Andranik St, Meghri',
    addressHy: 'Անդրանիկի 5, Մեղրի',
    streetEn: '5 Andranik St',
    streetHy: 'Անդրանիկի 5',
    regionEn: 'Syunik',
    regionHy: 'Սյունիք',
    phone: '+374 286 2-15-80',
    website: null,
    instagram: null,
    bookingUrl: null,
    menuUrl: null,
    image: 'https://example.com/meghri.jpg',
    images: ['https://example.com/meghri.jpg'],
    openingHours: { daily: '10:00-22:00' },
    openingHoursEn: 'Daily, 10:00 - 22:00',
    openingHoursHy: 'Ամեն օր, 10:00 - 22:00',
    cityId: 5,
    latitude: 38.9024,
    longitude: 46.2442,
    priceLevel: 1,
    priceRange: '$',
    averageCheckAmd: 3500,
    rating: 4.9,
    reviewCount: 94,
    visitMinutes: 70,
    featured: false,
    sortOrder: 4,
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

describe('RestaurantsService', () => {
  let service: RestaurantsService;
  let prisma: {
    restaurant: {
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
      restaurant: {
        findMany: vi.fn().mockResolvedValue(mockRestaurants),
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
        RestaurantsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<RestaurantsService>(RestaurantsService);
  });

  it('returns paginated results in Armenian sorted by distance when lat/lng are provided', async () => {
    const query = Object.assign(new QueryRestaurantsDto(), {
      lang: 'hy' as const,
      lat: 38.902,
      lng: 46.244,
      radius: 5000,
      page: 1,
      limit: 20,
    });

    const result = await service.findAll(query);

    expect(result.total).toBe(1);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.totalPages).toBe(1);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].slug).toBe('meghri-pomegranate-orchard');
    expect(result.items[0].name).toBe('Մեղրու նռան այգի');
    expect(result.items[0].distanceMeters).toBeDefined();
    expect(result.items[0].estimatedDriveMinutes).toBeDefined();
  });

  it('filters by dietary option and search query and supports pagination', async () => {
    const query = Object.assign(new QueryRestaurantsDto(), {
      dietary: 'vegan',
      search: 'lavash',
      page: 1,
      limit: 10,
    });

    const result = await service.findAll(query);

    expect(result.total).toBe(1);
    expect(result.items[0].slug).toBe('meghri-pomegranate-orchard');
  });

  it('paginates across pages deterministically', async () => {
    const page1 = await service.findAll(
      Object.assign(new QueryRestaurantsDto(), { page: 1, limit: 2 }),
    );
    const page2 = await service.findAll(
      Object.assign(new QueryRestaurantsDto(), { page: 2, limit: 2 }),
    );

    expect(page1.total).toBe(3);
    expect(page1.totalPages).toBe(2);
    expect(page1.items).toHaveLength(2);
    expect(page2.items).toHaveLength(1);
  });

  it('rejects partial coordinates when listing restaurants', async () => {
    const query = Object.assign(new QueryRestaurantsDto(), {
      lat: 39.5,
    });

    await expect(service.findAll(query)).rejects.toThrow(BadRequestException);
  });

  it('returns lightweight map markers', async () => {
    const query = Object.assign(new QueryRestaurantMarkersDto(), {
      lang: 'en' as const,
    });

    const markers = await service.markers(query);

    expect(markers).toHaveLength(3);
    expect(markers[0]).toMatchObject({
      type: 'restaurant',
      slug: 'takri-goris',
      latitude: 39.5094,
      longitude: 46.3389,
    });
  });

  it('finds nearby restaurants near a place slug', async () => {
    prisma.place.findFirst.mockResolvedValue({
      slug: 'tatev-monastery',
      nameEn: 'Tatev Monastery',
      nameHy: 'Տաթևի վանք',
      latitude: 39.3842,
      longitude: 46.2503,
    });

    const query = Object.assign(new QueryNearbyRestaurantsDto(), {
      place: 'tatev-monastery',
      radiusKm: 15,
      limit: 5,
    });

    const result = await service.findNearby(query);

    expect(result.origin.kind).toBe('place');
    expect(result.count).toBe(1);
    expect(result.restaurants[0].slug).toBe('tatev-gorge-terrace');
  });

  it('returns structured AI recommendations with matchReasons and summary', async () => {
    prisma.place.findFirst.mockResolvedValue({
      slug: 'tatev-monastery',
      nameEn: 'Tatev Monastery',
      nameHy: 'Տաթևի վանք',
      latitude: 39.3842,
      longitude: 46.2503,
    });

    const query = Object.assign(new RecommendRestaurantsDto(), {
      place: 'tatev-monastery',
      dietary: 'gluten-free',
      maxPriceLevel: 2,
      limit: 3,
    });

    const result = await service.recommend(query);

    expect(result.totalMatched).toBe(1);
    expect(result.recommendations[0].slug).toBe('tatev-gorge-terrace');
    expect(result.recommendations[0].matchReasons.length).toBeGreaterThan(0);
    expect(result.recommendations[0].summary).toContain('Tatev Gorge Terrace');
  });

  it('returns filter facets for mobile and web UIs', async () => {
    const filters = await service.getFilters('en');

    expect(filters.totalRestaurants).toBe(3);
    expect(filters.cities).toHaveLength(2);
    expect(filters.cuisines).toContain('armenian');
    expect(filters.dietaryOptions).toContain('vegan');
  });

  it('returns full structured restaurant details for GET /restaurants/:slug', async () => {
    prisma.restaurant.findFirst.mockResolvedValue(mockRestaurants[0]);

    const detail = await service.findBySlug('takri-goris', 'en');

    expect(detail).toMatchObject({
      id: 1,
      slug: 'takri-goris',
      name: 'Takri Restaurant',
      description: 'Warm stone-house dining in central Goris.',
      region: 'Syunik',
      city: { slug: 'goris', name: 'Goris' },
      street: '26 Mashtots St',
      address: '26 Mashtots St, Goris',
      phone: '+374 284 2-44-11',
      website: 'https://takri.example.am',
      instagram: 'https://instagram.com/takri.goris',
      rating: 4.8,
      reviewCount: 214,
      cuisine: 'Traditional Armenian & Grill',
      priceRange: '$$',
      latitude: 39.5094,
      longitude: 46.3389,
      images: ['https://example.com/takri.jpg'],
      openingHours: 'Daily, 10:00 - 23:00',
      isFeatured: true,
      isActive: true,
    });
    expect(detail.more.length).toBeGreaterThan(0);
  });

  it('throws NotFoundException for missing restaurant slug', async () => {
    prisma.restaurant.findFirst.mockResolvedValue(null);

    await expect(service.findBySlug('unknown-place', 'en')).rejects.toThrow(
      NotFoundException,
    );
  });
});
