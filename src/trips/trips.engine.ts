import type { City, Hotel, Place } from '@prisma/client';
import { Lang, pick, pickOpt } from '../common/lang.js';
import type {
  GenerateTripPlanDto,
  Interest,
  TravelPace,
} from './dto/trip.dto.js';

export interface GeoPoint {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface GeneratedStop {
  order: number;
  placeId: number;
  slug: string;
  name: string;
  short: string;
  category: string;
  image: string | null;
  latitude: number;
  longitude: number;
  recommendedDurationMin: number;
  travelFromPrevious: {
    distanceKm: number;
    durationMin: number;
  };
  highlight: string;
}

export interface DayPlan {
  dayNumber: number;
  title: string;
  dayDistanceKm: number;
  dayDurationMin: number;
  stops: GeneratedStop[];
  overnightRecommendation?: {
    citySlug: string;
    cityName: string;
    hotelNames: string[];
  } | null;
}

export interface GeneratedTripResult {
  title: string;
  summary: string;
  timeAvailable: string;
  pace: TravelPace;
  interests: Interest[];
  startPoint: GeoPoint;
  totalDistanceKm: number;
  estimatedDurationMin: number;
  days: DayPlan[];
}

/**
 * Calculates great-circle distance in kilometers using the Haversine formula.
 */
export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Estimates driving time in minutes through Syunik mountain terrain.
 * Assumes average speed of ~42 km/h plus a 4-minute transition buffer.
 */
export function estimateDriveMinutes(distanceKm: number): number {
  if (distanceKm <= 0.5) return 2;
  const minutes = Math.round((distanceKm / 42) * 60) + 4;
  return minutes;
}

type PlaceWithCityAndHotels = Place & {
  city?: (City & { hotels?: Hotel[] }) | null;
};

/**
 * Scores a place based on user interests.
 */
function scorePlace(p: Place, interests: Interest[]): number {
  let score = 0;
  const cat = String(p.category);

  for (const interest of interests) {
    switch (interest) {
      case 'NATURE':
        if (['NATURE', 'WATERFALL', 'VIEWPOINT', 'CAVE'].includes(cat))
          score += 3;
        break;
      case 'HISTORY':
        if (['MONASTERY', 'FORTRESS', 'MONUMENT', 'OBSERVATORY'].includes(cat))
          score += 3;
        if (p.historical) score += 2;
        break;
      case 'ADVENTURE':
        if (['CAVE', 'BRIDGE', 'NATURE', 'WATERFALL'].includes(cat)) score += 3;
        break;
      case 'PHOTOGRAPHY':
        if (['VIEWPOINT', 'MONASTERY', 'WATERFALL'].includes(cat)) score += 3;
        if (p.featured) score += 2;
        break;
      case 'CULTURE':
        if (['MONASTERY', 'OBSERVATORY', 'TOWN'].includes(cat)) score += 3;
        break;
      case 'RELAXATION':
        if (['BRIDGE', 'VIEWPOINT', 'NATURE'].includes(cat)) score += 2;
        break;
      case 'FOOD':
        if (['TOWN'].includes(cat) || p.cityId !== null) score += 2;
        break;
    }
  }

  if (p.featured) score += 2;
  if (p.mostVisited) score += 1;
  return score;
}

/**
 * Returns dwell time in minutes at a stop based on pace and category.
 */
function getDwellMinutes(category: string, pace: TravelPace): number {
  let base = 60;
  if (category === 'MONASTERY' || category === 'FORTRESS' || category === 'CAVE') {
    base = 75;
  } else if (category === 'VIEWPOINT' || category === 'WATERFALL') {
    base = 40;
  }

  if (pace === 'RELAXED') return Math.round(base * 1.3);
  if (pace === 'FAST_PACED') return Math.round(base * 0.7);
  return base;
}

export function generateTripPlan(
  dto: GenerateTripPlanDto,
  places: PlaceWithCityAndHotels[],
  cities: (City & { hotels?: Hotel[] })[],
  lang: Lang = 'en',
): GeneratedTripResult {
  const pace = dto.pace ?? 'BALANCED';
  const interests = dto.interests;
  const timeAvailable = dto.timeAvailable;

  // 1. Resolve starting point
  let startLat = 39.5081; // Default: Goris
  let startLon = 46.3358;
  let startName = 'Goris';

  const sp = dto.startingPoint;
  if (
    typeof sp.latitude === 'number' &&
    typeof sp.longitude === 'number' &&
    !isNaN(sp.latitude) &&
    !isNaN(sp.longitude)
  ) {
    startLat = sp.latitude;
    startLon = sp.longitude;
    startName = sp.name?.trim() || (lang === 'hy' ? 'Ընթացիկ վայր' : 'Current location');
  } else if (sp.placeSlug) {
    const pl = places.find((p) => p.slug === sp.placeSlug);
    if (pl && pl.latitude && pl.longitude) {
      startLat = pl.latitude;
      startLon = pl.longitude;
      startName = pick(lang, pl.nameEn, pl.nameHy);
    }
  } else if (sp.citySlug) {
    const cSlug = sp.citySlug.trim().toLowerCase();
    if (cSlug === 'tatev') {
      const tatev = places.find((p) => p.slug === 'tatev-monastery');
      if (tatev && tatev.latitude && tatev.longitude) {
        startLat = tatev.latitude;
        startLon = tatev.longitude;
        startName = pick(lang, tatev.nameEn, tatev.nameHy);
      }
    } else {
      const city = cities.find((c) => c.slug === cSlug);
      if (city) {
        startLat = city.latitude;
        startLon = city.longitude;
        startName = pick(lang, city.nameEn, city.nameHy);
      }
    }
  }

  const startPoint: GeoPoint = {
    latitude: startLat,
    longitude: startLon,
    name: startName,
  };

  // Filter valid places with coordinates
  const validPlaces = places.filter(
    (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number',
  );

  // Score all valid places
  const scored = validPlaces
    .map((p) => ({
      place: p,
      score: scorePlace(p, interests),
      distanceFromStart: haversineKm(
        startLat,
        startLon,
        p.latitude!,
        p.longitude!,
      ),
    }))
    .filter((item) => item.score > 0);

  // Determine budget parameters
  let targetStops = 3;
  let maxRadiusKm = 70;
  let numDays = 1;

  switch (timeAvailable) {
    case '2_HOURS':
      targetStops = pace === 'FAST_PACED' ? 2 : 1;
      maxRadiusKm = 25;
      numDays = 1;
      break;
    case 'HALF_DAY':
      targetStops = pace === 'FAST_PACED' ? 4 : pace === 'RELAXED' ? 2 : 3;
      maxRadiusKm = 50;
      numDays = 1;
      break;
    case '1_DAY':
      targetStops = pace === 'FAST_PACED' ? 6 : pace === 'RELAXED' ? 3 : 4;
      maxRadiusKm = 90;
      numDays = 1;
      break;
    case '2_3_DAYS':
      targetStops = pace === 'FAST_PACED' ? 10 : 7;
      maxRadiusKm = 160;
      numDays = 3;
      break;
  }

  // Filter by radius & sort by score / proximity
  let candidates = scored
    .filter((item) => item.distanceFromStart <= maxRadiusKm)
    .sort((a, b) => b.score - a.score || a.distanceFromStart - b.distanceFromStart);

  // If too few candidates within radius, expand radius
  if (candidates.length < targetStops) {
    candidates = scored.sort(
      (a, b) => a.distanceFromStart - b.distanceFromStart || b.score - a.score,
    );
  }

  // Sequential Nearest-Neighbor Routing
  const selectedPlaces: PlaceWithCityAndHotels[] = [];
  const visitedIds = new Set<number>();
  let currentLat = startLat;
  let currentLon = startLon;

  const countToPick = Math.min(targetStops, candidates.length);

  for (let i = 0; i < countToPick; i++) {
    let nearestCandidate: (typeof candidates)[0] | null = null;
    let minCost = Infinity;

    for (const cand of candidates) {
      if (visitedIds.has(cand.place.id)) continue;
      const d = haversineKm(
        currentLat,
        currentLon,
        cand.place.latitude!,
        cand.place.longitude!,
      );
      // Cost function: balance proximity with interest score
      const cost = d - cand.score * 4;
      if (cost < minCost) {
        minCost = cost;
        nearestCandidate = cand;
      }
    }

    if (!nearestCandidate) break;
    visitedIds.add(nearestCandidate.place.id);
    selectedPlaces.push(nearestCandidate.place);
    currentLat = nearestCandidate.place.latitude!;
    currentLon = nearestCandidate.place.longitude!;
  }

  // Build Day plans
  const days: DayPlan[] = [];
  let totalDistanceKm = 0;
  let totalDurationMin = 0;

  const stopsPerDay = Math.ceil(selectedPlaces.length / numDays);
  let globalOrder = 1;
  let prevLat = startLat;
  let prevLon = startLon;

  for (let d = 1; d <= numDays; d++) {
    const dayStops: GeneratedStop[] = [];
    let dayDist = 0;
    let dayDur = 0;

    const sliceStart = (d - 1) * stopsPerDay;
    const sliceEnd = Math.min(d * stopsPerDay, selectedPlaces.length);
    const dayPlaces = selectedPlaces.slice(sliceStart, sliceEnd);

    if (dayPlaces.length === 0 && d > 1) break;

    for (const pl of dayPlaces) {
      const legDist = haversineKm(
        prevLat,
        prevLon,
        pl.latitude!,
        pl.longitude!,
      );
      const legDriveMin = estimateDriveMinutes(legDist);
      const dwellMin = getDwellMinutes(pl.category, pace);

      dayDist += legDist;
      dayDur += legDriveMin + dwellMin;

      dayStops.push({
        order: globalOrder++,
        placeId: pl.id,
        slug: pl.slug,
        name: pick(lang, pl.nameEn, pl.nameHy),
        short: pick(lang, pl.shortEn, pl.shortHy),
        category: pl.category,
        image: pl.image,
        latitude: pl.latitude!,
        longitude: pl.longitude!,
        recommendedDurationMin: dwellMin,
        travelFromPrevious: {
          distanceKm: legDist,
          durationMin: legDriveMin,
        },
        highlight: pickOpt(lang, pl.locationEn, pl.locationHy) || pl.category,
      });

      prevLat = pl.latitude!;
      prevLon = pl.longitude!;
    }

    totalDistanceKm += dayDist;
    totalDurationMin += dayDur;

    // Overnight hotel recommendation for multi-day trips
    let overnight: DayPlan['overnightRecommendation'] = null;
    if (numDays > 1 && d < numDays && dayPlaces.length > 0) {
      const lastPlace = dayPlaces[dayPlaces.length - 1];
      const nearbyCity =
        lastPlace.city ||
        cities.reduce((best, c) => {
          const dist = haversineKm(
            lastPlace.latitude!,
            lastPlace.longitude!,
            c.latitude,
            c.longitude,
          );
          return dist < best.dist ? { city: c, dist } : best;
        }, { city: cities[0], dist: Infinity }).city;

      if (nearbyCity) {
        overnight = {
          citySlug: nearbyCity.slug,
          cityName: pick(lang, nearbyCity.nameEn, nearbyCity.nameHy),
          hotelNames: nearbyCity.hotels?.map((h) => h.name) ?? [],
        };
      }
    }

    const dayTitlesEn: Record<number, string> = {
      1: 'Day 1: Initial Discovery & Scenic Highlights',
      2: 'Day 2: Historic Sanctuaries & Deep Canyons',
      3: 'Day 3: Mountain Heights & Southern Gateways',
    };
    const dayTitlesHy: Record<number, string> = {
      1: 'Օր 1՝ Սկզբնական բացահայտում և տեսարժան վայրեր',
      2: 'Օր 2՝ Պատմական սրբավայրեր և խոր ձորեր',
      3: 'Օր 3՝ Լեռնային բարձունքներ և հարավային դարպասներ',
    };

    days.push({
      dayNumber: d,
      title:
        numDays === 1
          ? lang === 'hy'
            ? 'Օրվա երթուղի'
            : 'Day Itinerary'
          : lang === 'hy'
            ? dayTitlesHy[d] || `Օր ${d}`
            : dayTitlesEn[d] || `Day ${d}`,
      dayDistanceKm: Math.round(dayDist * 10) / 10,
      dayDurationMin: dayDur,
      stops: dayStops,
      overnightRecommendation: overnight,
    });
  }

  // Localized Trip Title & Summary
  const interestNamesEn = interests.map((i) => i.toLowerCase()).join(' & ');
  const interestNamesHy = interests
    .map((i) => {
      const map: Record<Interest, string> = {
        NATURE: 'բնություն',
        HISTORY: 'պատմություն',
        ADVENTURE: 'արկած',
        FOOD: 'խոհանոց',
        PHOTOGRAPHY: 'լուսանկարչություն',
        CULTURE: 'մշակույթ',
        RELAXATION: 'հանգիստ',
      };
      return map[i] || i;
    })
    .join(' և ');

  const titleEn = `Syunik ${interestNamesEn.toUpperCase()} Route from ${startName}`;
  const titleHy = `Սյունիքի ${interestNamesHy} երթուղի (${startName}-ից)`;

  const summaryEn = `A curated ${timeAvailable.toLowerCase().replace(/_/g, ' ')} (${pace.toLowerCase()} pace) itinerary starting from ${startName}, visiting ${selectedPlaces.length} destination(s) across Syunik.`;
  const summaryHy = `${startName}-ից սկսվող ${timeAvailable.toLowerCase().replace(/_/g, ' ')} երթուղի (${selectedPlaces.length} վայր)՝ ${interestNamesHy} սիրահարների համար։`;

  return {
    title: lang === 'hy' ? titleHy : titleEn,
    summary: lang === 'hy' ? summaryHy : summaryEn,
    timeAvailable,
    pace,
    interests,
    startPoint,
    totalDistanceKm: Math.round(totalDistanceKm * 10) / 10,
    estimatedDurationMin: totalDurationMin,
    days,
  };
}
