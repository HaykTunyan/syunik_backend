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

export const HOTEL_PROPERTY_TYPES = [
  'HOTEL',
  'BOUTIQUE',
  'GUESTHOUSE',
  'RESORT',
  'CAMPING',
  'BED_AND_BREAKFAST',
  'HOSTEL',
  'APARTMENT',
] as const;

export type HotelPropertyType = (typeof HOTEL_PROPERTY_TYPES)[number];

export const HOTEL_SORTS = [
  'featured',
  'score',
  'rating',
  'price_asc',
  'price_desc',
  'stars_desc',
  'distance',
  'nearest',
  'name',
] as const;

export type HotelSort = (typeof HOTEL_SORTS)[number];

const toBool = ({ value }: { value: unknown }) =>
  value === undefined ? undefined : value === 'true' || value === true;

const toTrimmedString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

export class HotelLangDto {
  @ApiPropertyOptional({ enum: ['en', 'hy'], default: 'en' })
  @IsOptional()
  @IsIn(['en', 'hy'])
  lang: Lang = 'en';
}

export class QueryHotelsDto extends HotelLangDto {
  @ApiPropertyOptional({ description: 'City slug, e.g. kapan, goris, sisian' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  stars?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  minStars?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minScore?: number;

  @ApiPropertyOptional({
    type: Number,
    minimum: 0,
    maximum: 10,
    description: 'Alias for minScore',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minRating?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Amenity keyword, e.g. pool, sauna, wifi' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  amenity?: string;

  @ApiPropertyOptional({ description: 'Tag filter, e.g. mountain-view, spa' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    description: 'Free-text search across name, address, amenities, tags, and city',
  })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Alias for search' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  q?: string;

  @ApiPropertyOptional({ type: Number, description: 'User latitude' })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  lat?: number;

  @ApiPropertyOptional({ type: Number, description: 'User longitude' })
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
    type: Number,
    description: 'Max distance in meters (requires lat and lng)',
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

  @ApiPropertyOptional({ enum: HOTEL_SORTS, default: 'featured' })
  @IsOptional()
  @IsIn(HOTEL_SORTS)
  sort?: HotelSort;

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

export class QueryHotelMarkersDto extends HotelLangDto {
  @ApiPropertyOptional({ description: 'City slug, e.g. kapan' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  minStars?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minScore?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  minLat?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  maxLat?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  minLng?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  maxLng?: number;
}

export class QueryNearbyHotelsDto extends HotelLangDto {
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

  @ApiPropertyOptional({ description: 'Origin city slug' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Origin place slug, e.g. tatev-monastery' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  place?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 250_000 })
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

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  minStars?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minScore?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Amenity filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  amenity?: string;

  @ApiPropertyOptional({ description: 'Tag filter' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;
}

export class RecommendHotelsDto extends HotelLangDto {
  @ApiPropertyOptional({ description: 'Target city slug' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'Landmark/place slug to stay near' })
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

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  minStars?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0, maximum: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  minScore?: number;

  @ApiPropertyOptional({ type: Number, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Desired amenity, e.g. sauna, pool' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  amenity?: string;

  @ApiPropertyOptional({ description: 'Desired tag, e.g. mountain-view' })
  @IsOptional()
  @Transform(toTrimmedString)
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ description: 'Free-text search query' })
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
