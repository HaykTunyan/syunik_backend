import 'reflect-metadata';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator';
import { isTravelDateAllowed, PHONE_REGEX } from '../inquiry.util.js';

const trimToUndefined = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

function EmailOrPhoneRequired(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'emailOrPhoneRequired',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(_value: unknown, args: ValidationArguments) {
          const dto = args.object as { email?: string; phone?: string };
          return Boolean(dto.email || dto.phone);
        },
        defaultMessage() {
          return 'Either email or phone is required';
        },
      },
    });
  };
}

function TravelDateWindow(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'travelDateWindow',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          if (value === undefined || value === null) return true;
          return typeof value === 'string' && isTravelDateAllowed(value);
        },
        defaultMessage() {
          return 'travelDate must be today or at most one year ahead';
        },
      },
    });
  };
}

export class CreateAirportInquiryDto {
  @ApiProperty({ minLength: 1, maxLength: 80 })
  @Transform(trimToUndefined)
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @EmailOrPhoneRequired()
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimToUndefined)
  @IsEmail()
  @MaxLength(200)
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimToUndefined)
  @IsString()
  @Matches(PHONE_REGEX, { message: 'Invalid phone number format' })
  phone?: string;

  @ApiProperty({ minLength: 10, maxLength: 1000 })
  @Transform(trimToUndefined)
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  message!: string;

  @ApiPropertyOptional({ description: 'ISO date, today through one year ahead' })
  @IsOptional()
  @Transform(trimToUndefined)
  @IsISO8601()
  @TravelDateWindow()
  travelDate?: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  passengers?: number;

  @ApiPropertyOptional({ enum: ['en', 'hy'] })
  @IsOptional()
  @IsIn(['en', 'hy'])
  language?: 'en' | 'hy';

  @ApiPropertyOptional({ enum: ['APP', 'WEB'], default: 'APP' })
  @IsOptional()
  @IsIn(['APP', 'WEB'])
  source?: 'APP' | 'WEB';

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  travelerPublicId?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  consentToShare?: boolean;

  @ApiPropertyOptional({ description: 'Leave empty (spam trap)', maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
