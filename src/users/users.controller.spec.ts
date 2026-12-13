import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TravelerGuard, type AuthenticatedTraveler } from './traveler.guard.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

const authTraveler: AuthenticatedTraveler = {
  id: 1,
  clientId: '550e8400-e29b-41d4-a716-446655440000',
  sessionId: 10,
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: {
    register: ReturnType<typeof vi.fn>;
    refresh: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    getMe: ReturnType<typeof vi.fn>;
    updateProfile: ReturnType<typeof vi.fn>;
    deleteAccount: ReturnType<typeof vi.fn>;
    getPreferences: ReturnType<typeof vi.fn>;
    updatePreferences: ReturnType<typeof vi.fn>;
    listFavorites: ReturnType<typeof vi.fn>;
    upsertFavorite: ReturnType<typeof vi.fn>;
    removeFavorite: ReturnType<typeof vi.fn>;
    listVisitedPlaces: ReturnType<typeof vi.fn>;
    upsertVisitedPlace: ReturnType<typeof vi.fn>;
    removeVisitedPlace: ReturnType<typeof vi.fn>;
    listRecentlyViewed: ReturnType<typeof vi.fn>;
    recordRecentlyViewed: ReturnType<typeof vi.fn>;
    clearRecentlyViewed: ReturnType<typeof vi.fn>;
    listPushDevices: ReturnType<typeof vi.fn>;
    registerPushDevice: ReturnType<typeof vi.fn>;
    removePushDevice: ReturnType<typeof vi.fn>;
    exportData: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    service = {
      register: vi.fn().mockResolvedValue({ accessToken: 'a', refreshToken: 'r' }),
      refresh: vi.fn().mockResolvedValue({ accessToken: 'a2', refreshToken: 'r2' }),
      logout: vi.fn().mockResolvedValue({ ok: true, revokedSessions: 1 }),
      getMe: vi.fn().mockResolvedValue({ id: 1 }),
      updateProfile: vi.fn().mockResolvedValue({ id: 1, name: 'Aram' }),
      deleteAccount: vi.fn().mockResolvedValue({ ok: true, deleted: true }),
      getPreferences: vi.fn().mockResolvedValue({ preferredLang: 'en' }),
      updatePreferences: vi.fn().mockResolvedValue({ preferredLang: 'hy' }),
      listFavorites: vi.fn().mockResolvedValue([]),
      upsertFavorite: vi.fn().mockResolvedValue({ id: 1 }),
      removeFavorite: vi.fn().mockResolvedValue({ ok: true }),
      listVisitedPlaces: vi.fn().mockResolvedValue([]),
      upsertVisitedPlace: vi.fn().mockResolvedValue({ id: 1 }),
      removeVisitedPlace: vi.fn().mockResolvedValue({ ok: true }),
      listRecentlyViewed: vi.fn().mockResolvedValue([]),
      recordRecentlyViewed: vi.fn().mockResolvedValue({ id: 1 }),
      clearRecentlyViewed: vi.fn().mockResolvedValue({ ok: true }),
      listPushDevices: vi.fn().mockResolvedValue([]),
      registerPushDevice: vi.fn().mockResolvedValue({ id: 1 }),
      removePushDevice: vi.fn().mockResolvedValue({ ok: true }),
      exportData: vi.fn().mockResolvedValue({ profile: {} }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    })
      .overrideGuard(TravelerGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('delegates auth and profile endpoints to UsersService', async () => {
    await controller.register({ name: 'Aram', clientId: authTraveler.clientId });
    await controller.refresh({ refreshToken: 'rt_123456789012345678901234567890' });
    await controller.logout(authTraveler, {});
    await controller.getMe(authTraveler);
    await controller.updateProfile(authTraveler, { name: 'Aram G.' });
    await controller.getPreferences(authTraveler);
    await controller.updatePreferences(authTraveler, { preferredLang: 'hy' });
    await controller.exportData(authTraveler, { lang: 'en' });
    await controller.deleteAccount(authTraveler);

    expect(service.register).toHaveBeenCalledTimes(1);
    expect(service.refresh).toHaveBeenCalledTimes(1);
    expect(service.logout).toHaveBeenCalledWith(authTraveler, {});
    expect(service.getMe).toHaveBeenCalledWith(1);
    expect(service.updateProfile).toHaveBeenCalledWith(1, { name: 'Aram G.' });
    expect(service.updatePreferences).toHaveBeenCalledWith(1, { preferredLang: 'hy' });
    expect(service.exportData).toHaveBeenCalledWith(1, 'en');
    expect(service.deleteAccount).toHaveBeenCalledWith(1);
  });

  it('delegates favorites, visited, recently viewed, and devices endpoints', async () => {
    await controller.listFavorites(authTraveler, { lang: 'en' });
    await controller.upsertFavorite(authTraveler, {
      targetType: 'PLACE',
      targetSlug: 'tatev-monastery',
    });
    await controller.removeFavorite(authTraveler, 'PLACE', 7);
    await controller.listVisitedPlaces(authTraveler, { lang: 'en' });
    await controller.upsertVisitedPlace(authTraveler, { placeSlug: 'tatev-monastery' });
    await controller.removeVisitedPlace(authTraveler, 7);
    await controller.listRecentlyViewed(authTraveler, { lang: 'en', limit: 20 });
    await controller.recordRecentlyViewed(authTraveler, {
      targetType: 'HOTEL',
      targetSlug: 'syunik-hotel-kapan',
    });
    await controller.clearRecentlyViewed(authTraveler);
    await controller.listPushDevices(authTraveler);
    await controller.registerPushDevice(authTraveler, {
      token: 'ExponentPushToken[abc123456789]',
      platform: 'ios',
    });
    await controller.removePushDevice(authTraveler, 5);

    expect(service.listFavorites).toHaveBeenCalledTimes(1);
    expect(service.upsertFavorite).toHaveBeenCalledTimes(1);
    expect(service.removeFavorite).toHaveBeenCalledWith(1, 'PLACE', 7);
    expect(service.upsertVisitedPlace).toHaveBeenCalledTimes(1);
    expect(service.removeVisitedPlace).toHaveBeenCalledWith(1, 7);
    expect(service.recordRecentlyViewed).toHaveBeenCalledTimes(1);
    expect(service.clearRecentlyViewed).toHaveBeenCalledWith(1);
    expect(service.registerPushDevice).toHaveBeenCalledTimes(1);
    expect(service.removePushDevice).toHaveBeenCalledWith(1, 5);
  });
});
