import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toLowerTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterTravelerDto {
  @ApiProperty({ example: 'Aram', maxLength: 100 })
  @Transform(trimValue)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'App-generated UUID (traveler public ID)',
  })
  @Transform(toLowerTrimmed)
  @IsUUID()
  clientId!: string;

  @ApiPropertyOptional({ enum: ['en', 'hy'], default: 'en' })
  @IsOptional()
  @IsIn(['en', 'hy'])
  preferredLang?: 'en' | 'hy';

  @ApiPropertyOptional({ example: 'iPhone 16 Pro' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(120)
  deviceName?: string;

  @ApiPropertyOptional({ enum: ['ios', 'android', 'web'] })
  @IsOptional()
  @Transform(toLowerTrimmed)
  @IsIn(['ios', 'android', 'web'])
  platform?: 'ios' | 'android' | 'web';
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Opaque refresh token issued by /users/register or /users/refresh' })
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  refreshToken!: string;
}

export class LogoutDto {
  @ApiPropertyOptional({ description: 'Specific refresh token to revoke' })
  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(500)
  refreshToken?: string;

  @ApiPropertyOptional({
    description: 'If true, revokes all active sessions for this traveler',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  allDevices?: boolean;
}
