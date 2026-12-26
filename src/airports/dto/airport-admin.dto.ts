import 'reflect-metadata';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';

const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateAirportDto {
  @ApiProperty({ example: 'syunik-airport' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  slug!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  nameEn!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nameHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cityId?: number;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  locationEn!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationHy?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  addressEn!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  addressHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  schedulingPhone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional()
  @IsString()
  @Matches(HH_MM, { message: 'opensAt must be in HH:MM format' })
  opensAt?: string;

  @ApiPropertyOptional({ example: '17:00' })
  @IsOptional()
  @IsString()
  @Matches(HH_MM, { message: 'closesAt must be in HH:MM format' })
  closesAt?: string;

  @ApiPropertyOptional({ type: [Number], description: 'Unique ISO weekdays 1-7' })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  openDays?: number[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hoursNoteEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hoursNoteHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  flightsInfoEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  flightsInfoHy?: string;

  @ApiPropertyOptional({ type: [Number], description: 'Unique ISO weekdays 1-7' })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  flightDays?: number[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  flightRoutes?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactPromptEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contactPromptHy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

export class UpdateAirportDto extends PartialType(CreateAirportDto) {}
