import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';

const toBool = ({ value }: { value: unknown }) =>
  value === undefined ? undefined : value === 'true' || value === true;

export class QueryAdminRestaurantsDto {
  @ApiPropertyOptional({ description: 'Filter by city slug' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  published?: boolean;

  @ApiPropertyOptional({ description: 'Search by name, slug, or cuisine' })
  @IsOptional()
  @IsString()
  q?: string;
}

export class CreateRestaurantDto {
  @ApiProperty({ example: 'takri-goris' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  slug!: string;

  @ApiProperty({ example: 'Takri Restaurant' })
  @IsString()
  @MinLength(1)
  nameEn!: string;

  @ApiPropertyOptional({ example: 'Թաքրի ռեստորան' })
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

  @ApiPropertyOptional({ example: 'Traditional Armenian & Syunik Grill' })
  @IsOptional()
  @IsString()
  cuisineEn?: string;

  @ApiPropertyOptional({ example: 'Ավանդական հայկական և սյունյաց խոհանոց' })
  @IsOptional()
  @IsString()
  cuisineHy?: string;

  @ApiPropertyOptional({ type: [String], example: ['armenian', 'grill'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cuisines?: string[];

  @ApiPropertyOptional({ type: [String], example: ['vegetarian', 'gluten-free'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryOptions?: string[];

  @ApiPropertyOptional({ type: [String], example: ['traditional', 'outdoor-seating'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signatureDishesEn?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  signatureDishesHy?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  addressEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  addressHy?: string;

  @ApiPropertyOptional({ example: '26 Mashtots St' })
  @IsOptional()
  @IsString()
  streetEn?: string;

  @ApiPropertyOptional({ example: 'Մաշտոցի փող. 26' })
  @IsOptional()
  @IsString()
  streetHy?: string;

  @ApiPropertyOptional({ example: 'Syunik', default: 'Syunik' })
  @IsOptional()
  @IsString()
  regionEn?: string;

  @ApiPropertyOptional({ example: 'Սյունիք', default: 'Սյունիք' })
  @IsOptional()
  @IsString()
  regionHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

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
  menuUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({ type: Object, example: { daily: '10:00-22:00' } })
  @IsOptional()
  @IsObject()
  openingHours?: Record<string, string>;

  @ApiPropertyOptional({ example: 'Daily, 10:00 - 22:00' })
  @IsOptional()
  @IsString()
  openingHoursEn?: string;

  @ApiPropertyOptional({ example: 'Ամեն օր, 10:00 - 22:00' })
  @IsOptional()
  @IsString()
  openingHoursHy?: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cityId!: number;

  @ApiProperty({ example: 39.5085 })
  @Type(() => Number)
  @IsLatitude()
  latitude!: number;

  @ApiProperty({ example: 46.3382 })
  @Type(() => Number)
  @IsLongitude()
  longitude!: number;

  @ApiPropertyOptional({ example: 2, minimum: 1, maximum: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  priceLevel?: number;

  @ApiPropertyOptional({ example: '$$' })
  @IsOptional()
  @IsString()
  priceRange?: string;

  @ApiPropertyOptional({ example: 6500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  averageCheckAmd?: number;

  @ApiPropertyOptional({ example: 4.8, minimum: 0, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ example: 120 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reviewCount?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(600)
  visitMinutes?: number;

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

export class UpdateRestaurantDto extends PartialType(CreateRestaurantDto) {}
