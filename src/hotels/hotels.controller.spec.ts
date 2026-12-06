import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminGuard } from '../auth/admin.guard.js';
import { HotelsAdminController } from './hotels-admin.controller.js';
import { HotelsAdminService } from './hotels-admin.service.js';
import { HotelsController } from './hotels.controller.js';
import { HotelsService } from './hotels.service.js';

describe('Hotels Controllers', () => {
  let controller: HotelsController;
  let adminController: HotelsAdminController;
  let service: {
    findAll: ReturnType<typeof vi.fn>;
    markers: ReturnType<typeof vi.fn>;
    findNearby: ReturnType<typeof vi.fn>;
    getFilters: ReturnType<typeof vi.fn>;
    recommend: ReturnType<typeof vi.fn>;
    findBySlug: ReturnType<typeof vi.fn>;
  };
  let adminService: {
    findAll: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    service = {
      findAll: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, limit: 20, totalPages: 1 }),
      markers: vi.fn().mockResolvedValue([]),
      findNearby: vi.fn().mockResolvedValue({ count: 0, hotels: [] }),
      getFilters: vi.fn().mockResolvedValue({ totalHotels: 0 }),
      recommend: vi.fn().mockResolvedValue({ recommendations: [] }),
      findBySlug: vi.fn().mockResolvedValue({ slug: 'syunik-hotel-kapan' }),
    };

    adminService = {
      findAll: vi.fn().mockResolvedValue([]),
      findById: vi.fn().mockResolvedValue({ id: 1 }),
      create: vi.fn().mockResolvedValue({ id: 1 }),
      update: vi.fn().mockResolvedValue({ id: 1 }),
      remove: vi.fn().mockResolvedValue({ id: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HotelsController, HotelsAdminController],
      providers: [
        { provide: HotelsService, useValue: service },
        { provide: HotelsAdminService, useValue: adminService },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<HotelsController>(HotelsController);
    adminController = module.get<HotelsAdminController>(HotelsAdminController);
  });

  it('delegates public controller endpoints to HotelsService', async () => {
    await controller.findAll({ lang: 'en', page: 1, limit: 20 });
    await controller.markers({ lang: 'hy' });
    await controller.nearby({ lang: 'en', city: 'kapan', radiusKm: 25, limit: 10 });
    await controller.filters({ lang: 'en' });
    await controller.recommend({ lang: 'en', limit: 5 });
    await controller.findOne('syunik-hotel-kapan', { lang: 'en' });

    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(service.markers).toHaveBeenCalledTimes(1);
    expect(service.findNearby).toHaveBeenCalledTimes(1);
    expect(service.getFilters).toHaveBeenCalledWith('en');
    expect(service.recommend).toHaveBeenCalledTimes(1);
    expect(service.findBySlug).toHaveBeenCalledWith('syunik-hotel-kapan', 'en');
  });

  it('delegates admin controller endpoints to HotelsAdminService', async () => {
    await adminController.findAll({});
    await adminController.findOne(1);
    await adminController.create({
      slug: 'syunik-hotel-kapan',
      name: 'Syunik Hotel Kapan',
      address: '1A Aram Manukyan St',
      cityId: 1,
      priceFrom: 60,
      priceTo: 95,
      score: 9.3,
    });
    await adminController.update(1, { name: 'Syunik Hotel Updated' });
    await adminController.remove(1);

    expect(adminService.findAll).toHaveBeenCalledTimes(1);
    expect(adminService.findById).toHaveBeenCalledWith(1);
    expect(adminService.create).toHaveBeenCalledTimes(1);
    expect(adminService.update).toHaveBeenCalledWith(1, {
      name: 'Syunik Hotel Updated',
    });
    expect(adminService.remove).toHaveBeenCalledWith(1);
  });
});
