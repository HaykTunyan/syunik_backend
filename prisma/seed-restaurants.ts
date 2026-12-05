import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

interface RestaurantSeedInput {
  slug: string;
  citySlug: string;
  nameEn: string;
  nameHy?: string;
  shortEn?: string;
  shortHy?: string;
  descriptionEn?: string;
  descriptionHy?: string;
  cuisineEn?: string;
  cuisineHy?: string;
  cuisines?: string[];
  dietaryOptions?: string[];
  tags?: string[];
  signatureDishesEn?: string[];
  signatureDishesHy?: string[];
  addressEn?: string;
  addressHy?: string;
  streetEn?: string;
  streetHy?: string;
  regionEn?: string;
  regionHy?: string;
  phone?: string;
  website?: string;
  instagram?: string;
  bookingUrl?: string;
  menuUrl?: string;
  image?: string;
  images?: string[];
  openingHours?: Record<string, string>;
  openingHoursEn?: string;
  openingHoursHy?: string;
  latitude: number;
  longitude: number;
  priceLevel?: number;
  priceRange?: string;
  averageCheckAmd?: number;
  rating?: number;
  reviewCount?: number;
  visitMinutes?: number;
  featured?: boolean;
  sortOrder?: number;
}

function loadRestaurantsTemplate(): RestaurantSeedInput[] {
  const fileUrl = new URL('./data/restaurants.template.json', import.meta.url);
  const raw = readFileSync(fileUrl, 'utf8');
  return JSON.parse(raw) as RestaurantSeedInput[];
}

export async function seedRestaurants(prisma: PrismaClient) {
  console.log('Seeding restaurants...');

  const restaurantsData = loadRestaurantsTemplate();
  const cities = await prisma.city.findMany({
    select: { id: true, slug: true },
  });
  const cityIdBySlug = new Map(cities.map((c) => [c.slug, c.id]));

  let count = 0;
  for (const item of restaurantsData) {
    const cityId = cityIdBySlug.get(item.citySlug);
    if (!cityId) {
      console.warn(
        `Skipping restaurant "${item.slug}": city "${item.citySlug}" not found.`,
      );
      continue;
    }

    const { citySlug: _citySlug, ...fields } = item;
    const data = {
      ...fields,
      cityId,
      published: true,
    };

    await prisma.restaurant.upsert({
      where: { slug: item.slug },
      update: data,
      create: data,
    });
    count += 1;
  }

  console.log(`Seeded ${count} restaurants.`);
}
