import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import type { Lang } from '../../common/lang.js';

export const RESTAURANT_SORTS = [
  'featured',
  'rating',
  'price_asc',
  'price_desc',
  'distance',
  'nearest',
  'name',
] as const;

export type RestaurantSort = (typeof RESTAURANT_SORTS)[number];

const toBool = ({ value }: { value: unknown }) =>
  value === undefined ? undefined : value === 'true' || value === true;

const toTrimmedString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RestaurantLangDto {
  @ApiPropertyOptional({ enum: ['en', 'hy'], default: 'en' })
  @IsOptional()
  @IsIn(['en', 'hy'])
  lang: Lang = 'en';
}

export class QueryRestaurantsDto extends RestaurantLangDto {
  @ApiPropertyOptional({ description: 'City slug, e.g. meghri, qajaran, goris' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'Cuisine name or tag, e.g. armenian, grill, cafe',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  cuisine?: string;

  @ApiPropertyOptional({
    description: 'Dietary option filter, e.g. vegetarian, vegan, gluten-free',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  dietary?: string;

  @ApiPropertyOptional({
    description: 'Feature tag filter, e.g. outdoor-seating, family-friendly',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priceLevel?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  maxPriceLevel?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    description: 'Free-text search across name, cuisine, dishes, description, and city',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Alias for search',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  q?: string;

  @ApiPropertyOptional({
    type: Number,
    description: 'User latitude for nearby filtering and distance sorting',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'User longitude for nearby filtering and distance sorting',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Alias for lat',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Alias for lng',
  })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Max distance in meters (e.g. 5000 for 5 km; requires lat and lng)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(250_000)
  radius?: number;

  @ApiPropertyOptional({
    type: Number,
    description: 'Max distance in kilometers (requires lat/latitude and lng/longitude)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(250)
  radiusKm?: number;

  @ApiPropertyOptional({ enum: RESTAURANT_SORTS, default: 'featured' })
  @IsOptional()
  @IsIn(RESTAURANT_SORTS)
  sort?: RestaurantSort;

  @ApiPropertyOptional({ type: Number, default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ type: Number, default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class QueryRestaurantMarkersDto extends RestaurantLangDto {
  @ApiPropertyOptional({ description: 'City slug, e.g. goris' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Cuisine name or tag' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  cuisine?: string;

  @ApiPropertyOptional({ description: 'Dietary option filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  dietary?: string;

  @ApiPropertyOptional({ description: 'Feature tag filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priceLevel?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  maxPriceLevel?: number;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({ type: Number, description: 'Map viewport south bound' })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  minLat?: number;

  @ApiPropertyOptional({ type: Number, description: 'Map viewport north bound' })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  maxLat?: number;

  @ApiPropertyOptional({ type: Number, description: 'Map viewport west bound' })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  minLng?: number;

  @ApiPropertyOptional({ type: Number, description: 'Map viewport east bound' })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  maxLng?: number;
}

export class QueryNearbyRestaurantsDto extends RestaurantLangDto {
  @ApiPropertyOptional({ type: Number, description: 'Origin latitude' })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @ApiPropertyOptional({ type: Number, description: 'Origin longitude' })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @ApiPropertyOptional({ type: Number, description: 'Alias for lat' })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ type: Number, description: 'Alias for lng' })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Origin city slug (used when lat/lng are omitted)',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'Origin place slug, e.g. tatev-monastery (used when lat/lng are omitted)',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  place?: string;

  @ApiPropertyOptional({
    type: Number,
    description: 'Radius in meters (e.g. 5000)',
    minimum: 1,
    maximum: 250_000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(250_000)
  radius?: number;

  @ApiPropertyOptional({ type: Number, default: 25, minimum: 0.5, maximum: 250 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(250)
  radiusKm = 25;

  @ApiPropertyOptional({ type: Number, default: 10, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 10;

  @ApiPropertyOptional({ description: 'Cuisine name or tag' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  cuisine?: string;

  @ApiPropertyOptional({ description: 'Dietary option filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  dietary?: string;

  @ApiPropertyOptional({ description: 'Feature tag filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  maxPriceLevel?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;
}

export class RecommendRestaurantsDto extends RestaurantLangDto {
  @ApiPropertyOptional({ description: 'Target city slug, e.g. goris' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'Landmark/place slug to search near, e.g. tatev-monastery',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  place?: string;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  lng?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 250_000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(250_000)
  radius?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0.5, maximum: 250 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(250)
  radiusKm?: number;

  @ApiPropertyOptional({ description: 'Preferred cuisine or tag' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  cuisine?: string;

  @ApiPropertyOptional({ description: 'Required dietary option, e.g. vegetarian' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  dietary?: string;

  @ApiPropertyOptional({ description: 'Desired vibe/feature tag, e.g. scenic-view' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  maxPriceLevel?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({ type: Number, minimum: 10, maximum: 300 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(10)
  @Max(300)
  maxVisitMinutes?: number;

  @ApiPropertyOptional({ description: 'Natural-language or keyword query' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Alias for search' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  q?: string;

  @ApiPropertyOptional({ type: Number, default: 5, minimum: 1, maximum: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  limit = 5;
}
