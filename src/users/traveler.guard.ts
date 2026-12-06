import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { TRAVELER_JWT_SERVICE } from './traveler-jwt.js';

export interface AuthenticatedTraveler {
  id: number;
  clientId: string;
  sessionId: number;
}

interface TravelerTokenPayload {
  sub: number;
  clientId: string;
  sid: number;
  typ: string;
}

@Injectable()
export class TravelerGuard implements CanActivate {
  constructor(
    @Inject(TRAVELER_JWT_SERVICE) private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const [type, token] = String(req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException();
    }

    let payload: TravelerTokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TravelerTokenPayload>(token);
    } catch {
      throw new UnauthorizedException();
    }

    if (
      payload.typ !== 'traveler' ||
      typeof payload.sub !== 'number' ||
      typeof payload.sid !== 'number'
    ) {
      throw new UnauthorizedException();
    }

    const session = await this.prisma.travelerSession.findUnique({
      where: { id: payload.sid },
      include: {
        traveler: {
          select: { id: true, clientId: true },
        },
      },
    });

    if (
      !session ||
      session.travelerId !== payload.sub ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException();
    }

    req.traveler = {
      id: session.traveler.id,
      clientId: session.traveler.clientId,
      sessionId: session.id,
    } satisfies AuthenticatedTraveler;

    return true;
  }
}
