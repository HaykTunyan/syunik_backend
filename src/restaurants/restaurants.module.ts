import { Module } from '@nestjs/common';
import { RestaurantsAdminController } from './restaurants-admin.controller.js';
import { RestaurantsAdminService } from './restaurants-admin.service.js';
import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';

@Module({
  controllers: [RestaurantsController, RestaurantsAdminController],
  providers: [RestaurantsService, RestaurantsAdminService],
  exports: [RestaurantsService, RestaurantsAdminService],
})
export class RestaurantsModule {}
