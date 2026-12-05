import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminGuard } from '../auth/admin.guard.js';
import { RestaurantsAdminController } from './restaurants-admin.controller.js';
import { RestaurantsAdminService } from './restaurants-admin.service.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';

describe('Restaurants Controllers', () => {
  let controller: RestaurantsController;
  let adminController: RestaurantsAdminController;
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
      findAll: vi.fn().mockResolvedValue([]),
      markers: vi.fn().mockResolvedValue([]),
      findNearby: vi.fn().mockResolvedValue({ count: 0, restaurants: [] }),
      getFilters: vi.fn().mockResolvedValue({ totalRestaurants: 0 }),
      recommend: vi.fn().mockResolvedValue({ recommendations: [] }),
      findBySlug: vi.fn().mockResolvedValue({ slug: 'takri-goris' }),
    };

    adminService = {
      findAll: vi.fn().mockResolvedValue([]),
      findById: vi.fn().mockResolvedValue({ id: 1 }),
      create: vi.fn().mockResolvedValue({ id: 1 }),
      update: vi.fn().mockResolvedValue({ id: 1 }),
      remove: vi.fn().mockResolvedValue({ id: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RestaurantsController, RestaurantsAdminController],
      providers: [
        { provide: RestaurantsService, useValue: service },
        { provide: RestaurantsAdminService, useValue: adminService },
      ],
    })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<RestaurantsController>(RestaurantsController);
    adminController = module.get<RestaurantsAdminController>(
      RestaurantsAdminController,
    );
  });

  it('delegates public controller endpoints to RestaurantsService', async () => {
    await controller.findAll({ lang: 'en', page: 1, limit: 20 });
    await controller.markers({ lang: 'hy' });
    await controller.nearby({ lang: 'en', city: 'goris', radiusKm: 25, limit: 10 });
    await controller.filters({ lang: 'en' });
    await controller.recommend({ lang: 'en', limit: 5 });
    await controller.findOne('takri-goris', { lang: 'en' });

    expect(service.findAll).toHaveBeenCalledTimes(1);
    expect(service.markers).toHaveBeenCalledTimes(1);
    expect(service.findNearby).toHaveBeenCalledTimes(1);
    expect(service.getFilters).toHaveBeenCalledWith('en');
    expect(service.recommend).toHaveBeenCalledTimes(1);
    expect(service.findBySlug).toHaveBeenCalledWith('takri-goris', 'en');
  });

  it('delegates admin controller endpoints to RestaurantsAdminService', async () => {
    await adminController.findAll({});
    await adminController.findOne(1);
    await adminController.create({
      slug: 'takri-goris',
      nameEn: 'Takri Restaurant',
      cityId: 2,
      latitude: 39.5094,
      longitude: 46.3389,
    });
    await adminController.update(1, { nameEn: 'Takri Updated' });
    await adminController.remove(1);

    expect(adminService.findAll).toHaveBeenCalledTimes(1);
    expect(adminService.findById).toHaveBeenCalledWith(1);
    expect(adminService.create).toHaveBeenCalledTimes(1);
    expect(adminService.update).toHaveBeenCalledWith(1, { nameEn: 'Takri Updated' });
    expect(adminService.remove).toHaveBeenCalledWith(1);
  });
});
