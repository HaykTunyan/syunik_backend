import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TravelerLangQueryDto } from './traveler-profile.dto.js';

export const FAVORITE_TARGET_TYPES = [
  'PLACE',
  'CITY',
  'RESTAURANT',
  'HOTEL',
  'CURATED_TRIP',
] as const;

export type FavoriteTargetTypeName = (typeof FAVORITE_TARGET_TYPES)[number];

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_')
    : value;

const toLowerTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class QueryFavoritesDto extends TravelerLangQueryDto {
  @ApiPropertyOptional({ enum: FAVORITE_TARGET_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(FAVORITE_TARGET_TYPES)
  targetType?: FavoriteTargetTypeName;
}

export class UpsertFavoriteDto {
  @ApiProperty({ enum: FAVORITE_TARGET_TYPES })
  @Transform(toUpperTrimmed)
  @IsIn(FAVORITE_TARGET_TYPES)
  targetType!: FavoriteTargetTypeName;

  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  targetId?: number;

  @ApiPropertyOptional({ example: 'tatev-monastery' })
  @IsOptional()
  @Transform(toLowerTrimmed)
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  targetSlug?: string;

  @ApiPropertyOptional({ example: 'Must visit at sunrise' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(300)
  note?: string;
}

export class UpsertVisitedPlaceDto {
  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  placeId?: number;

  @ApiPropertyOptional({ example: 'tatev-monastery' })
  @IsOptional()
  @Transform(toLowerTrimmed)
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  placeSlug?: string;

  @ApiPropertyOptional({ example: '2026-12-06T12:00:00Z' })
  @IsOptional()
  @IsDateString()
  visitedAt?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ example: 'Unforgettable views over the gorge' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class QueryRecentlyViewedDto extends TravelerLangQueryDto {
  @ApiPropertyOptional({ enum: FAVORITE_TARGET_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(FAVORITE_TARGET_TYPES)
  targetType?: FavoriteTargetTypeName;

  @ApiPropertyOptional({ type: Number, default: 20, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 20;
}

export class RecordRecentlyViewedDto {
  @ApiProperty({ enum: FAVORITE_TARGET_TYPES })
  @Transform(toUpperTrimmed)
  @IsIn(FAVORITE_TARGET_TYPES)
  targetType!: FavoriteTargetTypeName;

  @ApiPropertyOptional({ type: Number, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  targetId?: number;

  @ApiPropertyOptional({ example: 'tatev-monastery' })
  @IsOptional()
  @Transform(toLowerTrimmed)
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  targetSlug?: string;
}

export class RegisterPushDeviceDto {
  @ApiProperty({ example: 'ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]' })
  @Transform(trimValue)
  @IsString()
  @MinLength(10)
  @MaxLength(512)
  token!: string;

  @ApiProperty({ enum: ['ios', 'android', 'web'] })
  @Transform(toLowerTrimmed)
  @IsIn(['ios', 'android', 'web'])
  platform!: 'ios' | 'android' | 'web';

  @ApiPropertyOptional({ example: 'device-uuid-123' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(150)
  deviceId?: string;

  @ApiPropertyOptional({ example: '1.2.0' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(40)
  appVersion?: string;
}
