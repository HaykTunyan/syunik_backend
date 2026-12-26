
import { IsEnum, IsInt, IsOptional, IsString, IsUrl, Min } from 'class-validator';
import { MediaType } from '@prisma/client';

export class CreateMediaDto {
    @IsEnum(MediaType)
    type!: MediaType;

    @IsString()
    filename!: string;

    @IsOptional()
    @IsString()
    originalFilename?: string;

    @IsUrl()
    url!: string;

    @IsOptional()
    @IsString()
    mimeType?: string;

    @IsOptional()
    @IsString()
    storageKey?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    size?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    width?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    height?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    duration?: number;

    @IsOptional()
    @IsString()
    alt?: string;

    @IsOptional()
    @IsString()
    caption?: string;
}