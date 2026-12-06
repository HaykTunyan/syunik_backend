import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedTraveler } from './traveler.guard.js';

export const CurrentTraveler = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedTraveler => {
    const req = ctx.switchToHttp().getRequest();
    return req.traveler as AuthenticatedTraveler;
  },
);
