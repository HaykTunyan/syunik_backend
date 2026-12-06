import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { Lang } from '../../common/lang.js';
import {
  INTEREST_VALUES,
  PACE_VALUES,
  type Interest,
  type TravelPace,
} from '../../trips/dto/trip.dto.js';

const trimValue = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_') : value;

export class TravelerLangQueryDto {
  @ApiPropertyOptional({ enum: ['en', 'hy'], default: 'en' })
  @IsOptional()
  @IsIn(['en', 'hy'])
  lang: Lang = 'en';
}

export class UpdateTravelerProfileDto {
  @ApiPropertyOptional({ example: 'Aram Grigoryan' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatars/aram.jpg' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  @ApiPropertyOptional({ example: 'Exploring monasteries and trails across Syunik.' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ example: 'goris' })
  @IsOptional()
  @Transform(trimValue)
  @IsString()
  @MaxLength(80)
  homeCity?: string;
}

export class UpdateTravelerPreferencesDto {
  @ApiPropertyOptional({ enum: ['en', 'hy'] })
  @IsOptional()
  @IsIn(['en', 'hy'])
  preferredLang?: 'en' | 'hy';

  @ApiPropertyOptional({ enum: PACE_VALUES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(PACE_VALUES)
  preferredPace?: TravelPace;

  @ApiPropertyOptional({ enum: INTEREST_VALUES, isArray: true })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((v) => (typeof v === 'string' ? v.trim().toUpperCase() : v))
      : value,
  )
  @IsIn(INTEREST_VALUES, { each: true })
  preferredInterests?: Interest[];

  @ApiPropertyOptional({ type: [String], example: ['vegetarian', 'gluten-free'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryPreferences?: string[];

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  budgetLevel?: number;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  notificationsEnabled?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  marketingOptIn?: boolean;

  @ApiPropertyOptional({ enum: ['km', 'mi'] })
  @IsOptional()
  @IsIn(['km', 'mi'])
  distanceUnit?: 'km' | 'mi';
}
