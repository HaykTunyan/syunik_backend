import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

interface HotelSeedInput {
  slug: string;
  citySlug: string;
  name: string;
  nameHy?: string;
  shortEn?: string;
  shortHy?: string;
  descriptionEn?: string;
  descriptionHy?: string;
  stars?: number;
  propertyType?: string;
  address: string;
  addressHy?: string;
  streetEn?: string;
  streetHy?: string;
  regionEn?: string;
  regionHy?: string;
  phone?: string;
  email?: string;
  website?: string;
  instagram?: string;
  bookingUrl?: string;
  image?: string;
  images?: string[];
  latitude?: number;
  longitude?: number;
  priceFrom: number;
  priceTo: number;
  currency?: string;
  score: number;
  reviewCount?: number;
  amenitiesEn?: string[];
  amenitiesHy?: string[];
  tags?: string[];
  checkInTime?: string;
  checkOutTime?: string;
  roomsCount?: number;
  featured?: boolean;
  sortOrder?: number;
}

function loadHotelsTemplate(): HotelSeedInput[] {
  const fileUrl = new URL('./data/hotels.template.json', import.meta.url);
  const raw = readFileSync(fileUrl, 'utf8');
  return JSON.parse(raw) as HotelSeedInput[];
}

export async function seedHotels(prisma: PrismaClient) {
  console.log('Seeding hotels...');

  const hotelsData = loadHotelsTemplate();
  const cities = await prisma.city.findMany({
    select: { id: true, slug: true },
  });
  const cityIdBySlug = new Map(cities.map((c) => [c.slug, c.id]));

  let count = 0;
  for (const item of hotelsData) {
    const cityId = cityIdBySlug.get(item.citySlug);
    if (!cityId) {
      console.warn(
        `Skipping hotel "${item.slug}": city "${item.citySlug}" not found.`,
      );
      continue;
    }

    const { citySlug: _citySlug, ...fields } = item;
    const data = {
      ...fields,
      cityId,
      published: true,
    };

    const existingBySlug = await prisma.hotel.findUnique({
      where: { slug: item.slug },
      select: { id: true },
    });

    if (existingBySlug) {
      await prisma.hotel.update({
        where: { id: existingBySlug.id },
        data,
      });
    } else {
      const existingByName = await prisma.hotel.findFirst({
        where: { cityId, name: item.name },
        select: { id: true },
      });

      if (existingByName) {
        await prisma.hotel.update({
          where: { id: existingByName.id },
          data,
        });
      } else {
        await prisma.hotel.create({ data });
      }
    }
    count += 1;
  }

  console.log(`Seeded ${count} hotels.`);
}
