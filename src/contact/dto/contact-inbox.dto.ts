import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export const CONTACT_STATUSES = [
  'NEW',
  'IN_PROGRESS',
  'RESOLVED',
  'SPAM',
] as const;
export type ContactStatusValue = (typeof CONTACT_STATUSES)[number];

export const CONTACT_TOPICS = [
  'QUESTION',
  'SUGGESTION',
  'PARTNERSHIP',
  'SUPPORT',
  'OTHER',
] as const;
export type ContactTopicValue = (typeof CONTACT_TOPICS)[number];

export const CONTACT_SOURCES = ['WEB', 'APP'] as const;
export type ContactSourceValue = (typeof CONTACT_SOURCES)[number];

const toUpperTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() !== ''
    ? value.trim().toUpperCase()
    : value === ''
      ? undefined
      : value;

const toTrimmedOptional = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value.trim() === ''
      ? undefined
      : value.trim()
    : value;

export class QueryInboxMessagesDto {
  @ApiPropertyOptional({ enum: CONTACT_STATUSES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(CONTACT_STATUSES)
  status?: ContactStatusValue;

  @ApiPropertyOptional({ enum: CONTACT_TOPICS })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(CONTACT_TOPICS)
  topic?: ContactTopicValue;

  @ApiPropertyOptional({ enum: CONTACT_SOURCES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(CONTACT_SOURCES)
  source?: ContactSourceValue;

  @ApiPropertyOptional({
    description: 'Search name, email, subject, and message (case-insensitive)',
  })
  @IsOptional()
  @Transform(toTrimmedOptional)
  @IsString()
  @MaxLength(200)
  q?: string;

  @ApiPropertyOptional({ description: 'ISO 8601 start date' })
  @IsOptional()
  @Transform(toTrimmedOptional)
  @IsISO8601()
  from?: string;

  @ApiPropertyOptional({ description: 'ISO 8601 end date' })
  @IsOptional()
  @Transform(toTrimmedOptional)
  @IsISO8601()
  to?: string;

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
}

export class UpdateInboxMessageDto {
  @ApiPropertyOptional({ enum: CONTACT_STATUSES })
  @IsOptional()
  @Transform(toUpperTrimmed)
  @IsIn(CONTACT_STATUSES)
  status?: ContactStatusValue;

  @ApiPropertyOptional({ nullable: true, maxLength: 2000 })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(2000)
  adminNote?: string | null;
}
