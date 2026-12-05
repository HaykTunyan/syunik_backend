import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import type { Lang } from '../../common/lang.js';

export const TIME_AVAILABLE_VALUES = [
  '2_HOURS',
  'HALF_DAY',
  '1_DAY',
  '2_3_DAYS',
] as const;
export type TimeAvailable = (typeof TIME_AVAILABLE_VALUES)[number];

export const INTEREST_VALUES = [
  'NATURE',
  'HISTORY',
  'ADVENTURE',
  'FOOD',
  'PHOTOGRAPHY',
  'CULTURE',
  'RELAXATION',
] as const;
export type Interest = (typeof INTEREST_VALUES)[number];

export const PACE_VALUES = ['RELAXED', 'BALANCED', 'FAST_PACED'] as const;
export type TravelPace = (typeof PACE_VALUES)[number];

export class StartingPointDto {
  @IsOptional()
  @IsString()
  citySlug?: string;

  @IsOptional()
  @IsString()
  placeSlug?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  name?: string;
}

export class GenerateTripPlanDto {
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_')
      : value,
  )
  @IsIn(TIME_AVAILABLE_VALUES, {
    message: `timeAvailable must be one of: ${TIME_AVAILABLE_VALUES.join(', ')}`,
  })
  timeAvailable!: TimeAvailable;

  @IsArray()
  @ArrayMinSize(1)
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((v) =>
          typeof v === 'string' ? v.trim().toUpperCase() : v,
        )
      : value,
  )
  @IsIn(INTEREST_VALUES, {
    each: true,
    message: `Each interest must be one of: ${INTEREST_VALUES.join(', ')}`,
  })
  interests!: Interest[];

  @IsObject()
  @ValidateNested()
  @Type(() => StartingPointDto)
  startingPoint!: StartingPointDto;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_')
      : value,
  )
  @IsIn(PACE_VALUES, {
    message: `pace must be one of: ${PACE_VALUES.join(', ')}`,
  })
  pace?: TravelPace = 'BALANCED';

  @IsOptional()
  @IsIn(['en', 'hy'])
  lang?: Lang = 'en';
}

export class SaveTripDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  timeAvailable!: string;

  @IsArray()
  @IsString({ each: true })
  interests!: string[];

  @IsOptional()
  @IsString()
  pace?: string = 'BALANCED';

  @IsString()
  @IsNotEmpty()
  startName!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  startLatitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  startLongitude?: number;

  @Type(() => Number)
  @IsNumber()
  totalDistanceKm!: number;

  @Type(() => Number)
  @IsNumber()
  estimatedDurationMin!: number;

  @IsObject()
  itinerary!: Record<string, any>;
}

export class QueryCuratedTripsDto {
  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  timeAvailable?: string;

  @IsOptional()
  @IsString()
  interest?: string;

  @IsOptional()
  @IsIn(['en', 'hy'])
  lang?: Lang = 'en';
}

export class CuratedTripLangDto {
  @IsOptional()
  @IsIn(['en', 'hy'])
  lang?: Lang = 'en';
}
