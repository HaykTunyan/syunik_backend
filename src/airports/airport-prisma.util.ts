import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

function prismaCode(err: unknown): string | undefined {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

export function rethrowAirportPrismaError(
  err: unknown,
  notFoundMessage: string,
  conflictMessage: string,
): never {
  const code = prismaCode(err);
  if (code === 'P2002') {
    throw new ConflictException(conflictMessage);
  }
  if (code === 'P2025') {
    throw new NotFoundException(notFoundMessage);
  }
  throw new InternalServerErrorException('Database operation failed');
}
