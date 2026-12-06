import { createHmac } from 'node:crypto';

export const TRAVELER_JWT_SERVICE = 'TRAVELER_JWT_SERVICE';
export const TRAVELER_ACCESS_TTL_SECONDS = 3600;
export const TRAVELER_REFRESH_TTL_DAYS = 30;

/**
 * Derives an isolated signing secret for traveler JWTs so traveler tokens
 * can never verify against AdminGuard's JWT_SECRET (and vice versa).
 */
export function getTravelerJwtSecret(): string {
  const custom = process.env.TRAVELER_JWT_SECRET;
  if (custom && custom.length >= 32) return custom;

  const base = process.env.JWT_SECRET;
  if (!base || base.length < 32) {
    throw new Error(
      'JWT_SECRET is missing or too short (use at least 32 characters)',
    );
  }
  return createHmac('sha256', base)
    .update('syunik-traveler-jwt-v1')
    .digest('hex');
}
