import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TravelerGuard } from './traveler.guard.js';

describe('TravelerGuard', () => {
  let guard: TravelerGuard;
  let jwt: { verifyAsync: ReturnType<typeof vi.fn> };
  let prisma: { travelerSession: { findUnique: ReturnType<typeof vi.fn> } };

  const makeContext = (authHeader?: string): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          headers: authHeader ? { authorization: authHeader } : {},
        }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    jwt = { verifyAsync: vi.fn() };
    prisma = { travelerSession: { findUnique: vi.fn() } };
    guard = new TravelerGuard(jwt as never, prisma as never);
  });

  it('rejects missing bearer token', async () => {
    await expect(guard.canActivate(makeContext())).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects non-traveler JWT payloads', async () => {
    jwt.verifyAsync.mockResolvedValueOnce({ sub: 1, typ: 'admin', sid: 1 });

    await expect(
      guard.canActivate(makeContext('Bearer token123')),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects revoked sessions', async () => {
    jwt.verifyAsync.mockResolvedValueOnce({
      sub: 1,
      clientId: 'uuid-1',
      sid: 10,
      typ: 'traveler',
    });
    prisma.travelerSession.findUnique.mockResolvedValueOnce({
      id: 10,
      travelerId: 1,
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      traveler: { id: 1, clientId: 'uuid-1' },
    });

    await expect(
      guard.canActivate(makeContext('Bearer token123')),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('attaches authenticated traveler for valid active sessions', async () => {
    const req: { headers: Record<string, string>; traveler?: unknown } = {
      headers: { authorization: 'Bearer valid-token' },
    };
    const ctx = {
      switchToHttp: () => ({ getRequest: () => req }),
    } as unknown as ExecutionContext;

    jwt.verifyAsync.mockResolvedValueOnce({
      sub: 1,
      clientId: 'uuid-1',
      sid: 10,
      typ: 'traveler',
    });
    prisma.travelerSession.findUnique.mockResolvedValueOnce({
      id: 10,
      travelerId: 1,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      traveler: { id: 1, clientId: 'uuid-1' },
    });

    const allowed = await guard.canActivate(ctx);
    expect(allowed).toBe(true);
    expect(req.traveler).toEqual({
      id: 1,
      clientId: 'uuid-1',
      sessionId: 10,
    });
  });
});
