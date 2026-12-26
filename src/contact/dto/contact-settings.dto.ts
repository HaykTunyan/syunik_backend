import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export const SOCIAL_PLATFORMS = [
  'TIKTOK',
  'INSTAGRAM',
  'FACEBOOK',
  'PINTEREST',
  'TWITTER',
  'YOUTUBE',
  'TELEGRAM',
  'WHATSAPP',
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

const HH_MM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE_REGEX = /^[+\d\s().-]{6,30}$/;

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

export class UpdateContactInfoDto {
  @ApiPropertyOptional({ example: 'syunikdreams@gmail.com' })
  @IsOptional()
  @Transform(trimString)
  @IsEmail()
  @MaxLength(200)
  emailEn?: string;

  @ApiPropertyOptional({ example: '+374 99 990797' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @Matches(PHONE_REGEX, { message: 'Invalid phone number format' })
  @MaxLength(30)
  phoneEn?: string;

  @ApiPropertyOptional({ example: 'Syunik Region, Armenia' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(300)
  addressEn?: string;

  @ApiPropertyOptional({ example: 'Սյունիքի մարզ, Հայաստան' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MinLength(2)
  @MaxLength(300)
  addressHy?: string;
}

export class WorkingHoursDayDto {
  @ApiProperty({ minimum: 1, maximum: 7, example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @ApiPropertyOptional({ nullable: true, example: '09:00' })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @Matches(HH_MM_REGEX, { message: 'opensAt must be in HH:MM format' })
  opensAt?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '18:00' })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(trimString)
  @IsString()
  @Matches(HH_MM_REGEX, { message: 'closesAt must be in HH:MM format' })
  closesAt?: string | null;

  @ApiProperty({ default: false })
  @IsBoolean()
  closed!: boolean;
}

export class UpdateWorkingHoursDto {
  @ApiProperty({ type: [WorkingHoursDayDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => WorkingHoursDayDto)
  days!: WorkingHoursDayDto[];
}

export class CreateSocialLinkDto {
  @ApiProperty({ enum: SOCIAL_PLATFORMS })
  @Transform(toUpperTrimmed)
  @IsIn(SOCIAL_PLATFORMS)
  platform!: SocialPlatform;

  @ApiPropertyOptional({ maxLength: 80 })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiProperty({ example: 'https://instagram.com/example' })
  @Transform(trimString)
  @IsString()
  @IsUrl({ require_protocol: true })
  @Matches(/^https:\/\//i, { message: 'url must start with https://' })
  @MaxLength(500)
  url!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  published?: boolean;
}

export class UpdateSocialLinkDto extends PartialType(CreateSocialLinkDto) {}
