import { Module } from '@nestjs/common';
import { HotelsAdminController } from './hotels-admin.controller.js';
import { HotelsAdminService } from './hotels-admin.service.js';
import { HotelsController } from './hotels.controller.js';
import { HotelsService } from './hotels.service.js';

@Module({
  controllers: [HotelsController, HotelsAdminController],
  providers: [HotelsService, HotelsAdminService],
  exports: [HotelsService, HotelsAdminService],
})
export class HotelsModule {}
