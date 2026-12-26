const WEEKDAY_MAP: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

export function telUrl(phone?: string | null): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (!trimmed) return null;
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/[\s\-()]+/g, '').replace(/^\+/, '');
  if (!digits) return null;
  return `tel:${hasPlus ? '+' : ''}${digits}`;
}

export function mailtoUrl(
  email?: string | null,
  subject?: string | null,
): string | null {
  if (!email) return null;
  const trimmedEmail = email.trim();
  if (!trimmedEmail) return null;
  const trimmedSubject = subject?.trim();
  if (trimmedSubject) {
    return `mailto:${trimmedEmail}?subject=${encodeURIComponent(trimmedSubject)}`;
  }
  return `mailto:${trimmedEmail}`;
}

export function isOpenNow(
  opensAt: string | null | undefined,
  closesAt: string | null | undefined,
  openDays: number[] | null | undefined,
  now: Date,
  timeZone = 'Asia/Yerevan',
): boolean | null {
  if (!openDays || openDays.length === 0 || !opensAt || !closesAt) {
    return null;
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const dayOfWeek = WEEKDAY_MAP[weekday];

  if (!dayOfWeek) return null;
  if (!openDays.includes(dayOfWeek)) return false;

  const localTime = `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
  return localTime >= opensAt && localTime < closesAt;
}
