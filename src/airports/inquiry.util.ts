const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;

export const PHONE_REGEX = /^[+\d\s().-]{6,30}$/;

export function inquiryReference(id: number): string {
  return `A-${String(id).padStart(5, '0')}`;
}

export function countUrls(text: string): number {
  return [...text.matchAll(URL_PATTERN)].length;
}

export function isTravelDateAllowed(value: string, now = new Date()): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const stamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(stamp);
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return false;
  }
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const max = new Date(today);
  max.setUTCFullYear(max.getUTCFullYear() + 1);
  return stamp >= today && stamp <= max.getTime();
}
