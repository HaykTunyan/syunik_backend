import type { Prisma } from '@prisma/client';

export const restaurantWithCity = {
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
} satisfies Prisma.RestaurantInclude;

export type RestaurantWithCity = Prisma.RestaurantGetPayload<{
  include: typeof restaurantWithCity;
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

export function matchesRestaurantFilters(
  r: RestaurantWithCity,
  filters: {
    cuisine?: string;
    dietary?: string;
    tag?: string;
    q?: string;
  },
): boolean {
  if (filters.cuisine) {
    const needle = filters.cuisine.trim().toLowerCase();
    const matchesArray = includesNormalized(r.cuisines, needle);
    const matchesText =
      (r.cuisineEn?.toLowerCase().includes(needle) ?? false) ||
      (r.cuisineHy?.toLowerCase().includes(needle) ?? false);
    if (!matchesArray && !matchesText) return false;
  }

  if (filters.dietary && !includesNormalized(r.dietaryOptions, filters.dietary)) {
    return false;
  }

  if (filters.tag && !includesNormalized(r.tags, filters.tag)) {
    return false;
  }

  if (filters.q) {
    const needle = filters.q.trim().toLowerCase();
    const haystack = [
      r.slug,
      r.nameEn,
      r.nameHy,
      r.shortEn,
      r.shortHy,
      r.descriptionEn,
      r.descriptionHy,
      r.cuisineEn,
      r.cuisineHy,
      r.addressEn,
      r.addressHy,
      r.streetEn,
      r.streetHy,
      r.regionEn,
      r.regionHy,
      r.city.nameEn,
      r.city.nameHy,
      r.city.slug,
      ...r.cuisines,
      ...r.dietaryOptions,
      ...r.tags,
      ...r.signatureDishesEn,
      ...r.signatureDishesHy,
    ]
      .filter((part): part is string => Boolean(part))
      .join(' ')
      .toLowerCase();

    if (!haystack.includes(needle)) return false;
  }

  return true;
}
