import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import {
  HOTEL_PROPERTY_TYPES,
  type HotelPropertyType,
} from './hotel.dto.js';

const toBool = ({ value }: { value: unknown }) =>
  value === undefined ? undefined : value === 'true' || value === true;

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

export class QueryAdminHotelsDto {
  @ApiPropertyOptional({ description: 'Filter by city slug' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  published?: boolean;

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiPropertyOptional({ description: 'Search by name, slug, or address' })
  @IsOptional()
  @IsString()
  q?: string;
}

export class CreateHotelDto {
  @ApiProperty({ example: 'syunik-hotel-kapan' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  slug!: string;

  @ApiProperty({ example: 'Syunik Hotel Kapan' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiPropertyOptional({ example: 'Սյունիք հյուրանոց Կապան' })
  @IsOptional()
  @IsString()
  nameHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shortEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shortHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionHy?: string;

  @ApiPropertyOptional({ example: 4, minimum: 1, maximum: 5, default: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  stars?: number;

  @ApiPropertyOptional({ enum: HOTEL_PROPERTY_TYPES, default: 'HOTEL' })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(HOTEL_PROPERTY_TYPES)
  propertyType?: HotelPropertyType;

  @ApiProperty({ example: '1A Aram Manukyan St, Kapan, Syunik Province, Armenia' })
  @IsString()
  @MinLength(1)
  address!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  addressHy?: string;

  @ApiPropertyOptional({ example: '1A Aram Manukyan St' })
  @IsOptional()
  @IsString()
  streetEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  streetHy?: string;

  @ApiPropertyOptional({ default: 'Syunik' })
  @IsOptional()
  @IsString()
  regionEn?: string;

  @ApiPropertyOptional({ default: 'Սյունիք' })
  @IsOptional()
  @IsString()
  regionHy?: string;

  @ApiPropertyOptional({ example: '+374 285 2-88-88' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  instagram?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bookingUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cityId!: number;

  @ApiPropertyOptional({ example: 39.2075 })
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional({ example: 46.4058 })
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiProperty({ example: 60, minimum: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  priceFrom!: number;

  @ApiProperty({ example: 95, minimum: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  priceTo!: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ example: 9.3, minimum: 0, maximum: 10 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(10)
  score!: number;

  @ApiPropertyOptional({ example: 284, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reviewCount?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenitiesEn?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenitiesHy?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ example: '14:00' })
  @IsOptional()
  @IsString()
  checkInTime?: string;

  @ApiPropertyOptional({ example: '12:00' })
  @IsOptional()
  @IsString()
  checkOutTime?: string;

  @ApiPropertyOptional({ example: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  roomsCount?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({ description: 'Alias for featured', default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @ApiPropertyOptional({ description: 'Alias for published', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateHotelDto extends PartialType(CreateHotelDto) {}
