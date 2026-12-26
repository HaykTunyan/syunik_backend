
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { MediaEntityType, MediaRole } from '@prisma/client';

export class AttachMediaDto {
    @IsEnum(MediaEntityType)
    entityType!: MediaEntityType;

    @IsInt()
    entityId!: number;

    @IsOptional()
    @IsEnum(MediaRole)
    role?: MediaRole;

    @IsOptional()
    @IsInt()
    @Min(0)
    sortOrder?: number;
}
