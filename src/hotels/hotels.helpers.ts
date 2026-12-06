import type { Prisma } from '@prisma/client';

export const hotelWithCity = {
  city: {
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameHy: true,
      latitude: true,
      longitude: true,
    },
  },
} satisfies Prisma.HotelInclude;

export type HotelWithCity = Prisma.HotelGetPayload<{
  include: typeof hotelWithCity;
}>;

export function normalizeTokens(values?: string[]): string[] | undefined {
  if (!values) return undefined;
  return [...new Set(values.map((v) => v.trim().toLowerCase()).filter(Boolean))];
}

export function includesNormalized(list: string[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  return list.some(
    (item) => item.toLowerCase() === needle || item.toLowerCase().includes(needle),
  );
}

export function matchesHotelFilters(
  h: HotelWithCity,
  filters: {
    amenity?: string;
    tag?: string;
    q?: string;
    minPrice?: number;
    maxPrice?: number;
  },
): boolean {
  if (filters.minPrice !== undefined && h.priceTo < filters.minPrice) {
    return false;
  }

  if (filters.maxPrice !== undefined && h.priceFrom > filters.maxPrice) {
    return false;
  }

  if (filters.amenity) {
    const matchesEn = includesNormalized(h.amenitiesEn, filters.amenity);
    const matchesHy = includesNormalized(h.amenitiesHy, filters.amenity);
    if (!matchesEn && !matchesHy) return false;
  }

  if (filters.tag && !includesNormalized(h.tags, filters.tag)) {
    return false;
  }

  if (filters.q) {
    const needle = filters.q.trim().toLowerCase();
    const haystack = [
      h.slug,
      h.name,
      h.nameHy,
      h.shortEn,
      h.shortHy,
      h.descriptionEn,
      h.descriptionHy,
      h.propertyType,
      h.address,
      h.addressHy,
      h.streetEn,
      h.streetHy,
      h.regionEn,
      h.regionHy,
      h.city.nameEn,
      h.city.nameHy,
      h.city.slug,
      ...h.amenitiesEn,
      ...h.amenitiesHy,
      ...h.tags,
    ]
      .filter((part): part is string => Boolean(part))
      .join(' ')
      .toLowerCase();

    if (!haystack.includes(needle)) return false;
  }

  return true;
}
