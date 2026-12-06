import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import {
  getTravelerJwtSecret,
  TRAVELER_ACCESS_TTL_SECONDS,
  TRAVELER_JWT_SERVICE,
} from './traveler-jwt.js';
import { TravelerGuard } from './traveler.guard.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }])],
  controllers: [UsersController],
  providers: [
    {
      provide: TRAVELER_JWT_SERVICE,
      useFactory: () =>
        new JwtService({
          secret: getTravelerJwtSecret(),
          signOptions: { expiresIn: TRAVELER_ACCESS_TTL_SECONDS },
        }),
    },
    TravelerGuard,
    UsersService,
  ],
  exports: [UsersService, TravelerGuard, TRAVELER_JWT_SERVICE],
})
export class UsersModule {}
