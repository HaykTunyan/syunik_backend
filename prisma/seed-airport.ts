import type { PrismaClient } from '@prisma/client';

export async function seedAirport(prisma: PrismaClient) {
  console.log('Seeding airport...');

  const kapan = await prisma.city.findUnique({
    where: { slug: 'kapan' },
    select: { id: true },
  });

  const data = {
    slug: 'syunik-airport',
    nameEn: 'Syunik Airport',
    nameHy: null,
    cityId: kapan?.id ?? null,
    locationEn: 'Kapan, Syunik Province',
    locationHy: null,
    addressEn: '70 Gaghtakan St., Kapan, Syunik Province',
    addressHy: null,
    schedulingPhone: '+374 60757576',
    email: 'info@syunik.aero',
    opensAt: '09:00',
    closesAt: '17:00',
    openDays: [] as number[],
    hoursNoteEn: 'Based on local listings. Please confirm by phone.',
    hoursNoteHy: null,
    flightsInfoEn:
      'Flights usually run Monday to Friday (Yerevan-Kapan-Yerevan), subject to weather and maintenance. Call to confirm.',
    flightsInfoHy: null,
    flightDays: [1, 2, 3, 4, 5],
    flightRoutes: ['Yerevan-Kapan-Yerevan'],
    contactPromptEn: 'For the flight schedule, call or send an email.',
    contactPromptHy: null,
    latitude: null,
    longitude: null,
    images: [] as string[],
    verified: false,
    published: true,
  };

  await prisma.airport.upsert({
    where: { slug: data.slug },
    update: data,
    create: data,
  });

  console.log('Seeded 1 airport (syunik-airport).');
}
