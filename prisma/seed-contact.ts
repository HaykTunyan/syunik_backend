import { existsSync, readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const ALLOWED_PLATFORMS = new Set([
  'TIKTOK',
  'INSTAGRAM',
  'FACEBOOK',
  'PINTEREST',
  'TWITTER',
  'YOUTUBE',
  'TELEGRAM',
  'WHATSAPP',
]);

interface SocialLinkInput {
  platform: string;
  label?: string;
  url: string;
  sortOrder?: number;
  published?: boolean;
}

const workingHoursSeed = [
  { dayOfWeek: 1, opensAt: '09:00', closesAt: '18:00', closed: false },
  { dayOfWeek: 2, opensAt: '09:00', closesAt: '18:00', closed: false },
  { dayOfWeek: 3, opensAt: '09:00', closesAt: '18:00', closed: false },
  { dayOfWeek: 4, opensAt: '09:00', closesAt: '18:00', closed: false },
  { dayOfWeek: 5, opensAt: '09:00', closesAt: '18:00', closed: false },
  { dayOfWeek: 6, opensAt: '10:00', closesAt: '16:00', closed: false },
  { dayOfWeek: 7, opensAt: null, closesAt: null, closed: true },
];

export async function seedContact(prisma: PrismaClient) {
  console.log('Seeding contact data...');

  for (const row of workingHoursSeed) {
    await prisma.workingHours.upsert({
      where: { dayOfWeek: row.dayOfWeek },
      update: {
        opensAt: row.opensAt,
        closesAt: row.closesAt,
        closed: row.closed,
      },
      create: row,
    });
  }

  const socialPath = new URL('./data/contact-social.json', import.meta.url);
  if (!existsSync(socialPath)) {
    console.warn(
      'prisma/data/contact-social.json not found; skipping social links seed.',
    );
  } else {
    const parsed = JSON.parse(readFileSync(socialPath, 'utf8')) as {
      links?: SocialLinkInput[];
    };
    const links = Array.isArray(parsed.links) ? parsed.links : [];
    for (const item of links) {
      const platform = item.platform?.trim().toUpperCase();
      if (!platform || !ALLOWED_PLATFORMS.has(platform) || !item.url) {
        console.warn('Skipping invalid social link entry in contact-social.json.');
        continue;
      }
      await prisma.socialLink.upsert({
        where: { platform_url: { platform, url: item.url } },
        update: {
          label: item.label ?? null,
          sortOrder: item.sortOrder ?? 0,
          published: item.published ?? true,
        },
        create: {
          platform,
          label: item.label ?? null,
          url: item.url,
          sortOrder: item.sortOrder ?? 0,
          published: item.published ?? true,
        },
      });
    }
  }

  await prisma.contactMessage.updateMany({
    where: { handled: true, status: 'NEW' },
    data: { status: 'RESOLVED' },
  });

  const requiredKeys = ['contact.email', 'contact.phone', 'contact.address'];
  const existingSettings = await prisma.siteSetting.findMany({
    where: { key: { in: requiredKeys } },
    select: { key: true },
  });
  const presentKeys = new Set(existingSettings.map((s) => s.key));
  for (const key of requiredKeys) {
    if (!presentKeys.has(key)) {
      console.warn(`Missing SiteSetting key "${key}" (not auto-created).`);
    }
  }
}
