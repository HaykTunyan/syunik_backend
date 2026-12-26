

import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { MediaEntityType, MediaRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMediaDto } from './dto/create-media.dto.js';
import { UpdateMediaDto } from './dto/update-media.dto.js';
import { AttachMediaDto } from './dto/attach-media.dto.js';

@Injectable()
export class MediaService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateMediaDto) {
        return this.prisma.media.create({
            data: {
                type: dto.type,
                filename: dto.filename,
                originalFilename: dto.originalFilename,
                url: dto.url,
                mimeType: dto.mimeType,
                storageKey: dto.storageKey,
                size: dto.size,
                width: dto.width,
                height: dto.height,
                duration: dto.duration,
                alt: dto.alt,
                caption: dto.caption,
            },
        });
    }

    async findAll(includeInactive = false) {
        return this.prisma.media.findMany({
            where: includeInactive ? undefined : { isActive: true },
            include: {
                attachments: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: number) {
        const media = await this.prisma.media.findUnique({
            where: { id },
            include: {
                attachments: true,
            },
        });

        if (!media) {
            throw new NotFoundException(`Media with ID ${id} not found`);
        }

        return media;
    }

    async findByEntity(
        entityType: string,
        entityId: number,
    ) {
        const validatedEntityType = this.validateEntityType(entityType);

        return this.prisma.media.findMany({
            where: {
                isActive: true,
                attachments: {
                    some: {
                        entityType: validatedEntityType,
                        entityId,
                    },
                },
            },
            include: {
                attachments: {
                    where: {
                        entityType: validatedEntityType,
                        entityId,
                    },
                    orderBy: {
                        sortOrder: 'asc',
                    },
                },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
    }

    async update(id: number, dto: UpdateMediaDto) {
        await this.findOne(id);

        return this.prisma.media.update({
            where: { id },
            data: {
                type: dto.type,
                filename: dto.filename,
                originalFilename: dto.originalFilename,
                url: dto.url,
                mimeType: dto.mimeType,
                storageKey: dto.storageKey,
                size: dto.size,
                width: dto.width,
                height: dto.height,
                duration: dto.duration,
                alt: dto.alt,
                caption: dto.caption,
            },
        });
    }

    async remove(id: number) {
        await this.findOne(id);

        return this.prisma.media.update({
            where: { id },
            data: {
                isActive: false,
            },
        });
    }

    async attach(id: number, dto: AttachMediaDto) {
        await this.findOne(id);
        const validatedEntityType = this.validateEntityType(dto.entityType);

        const existing = await this.prisma.mediaAttachment.findFirst({
            where: {
                mediaId: id,
                entityType: validatedEntityType,
                entityId: dto.entityId,
            },
        });

        if (existing) {
            throw new BadRequestException(
                'Media is already attached to this entity',
            );
        }

        return this.prisma.mediaAttachment.create({
            data: {
                mediaId: id,
                entityType: validatedEntityType,
                entityId: dto.entityId,
                role: dto.role ?? MediaRole.GALLERY,
                sortOrder: dto.sortOrder ?? 0,
            },
        });
    }

    async detach(
        id: number,
        entityType: string,
        entityId: number,
    ) {
        const validatedEntityType = this.validateEntityType(entityType);
        const attachment = await this.prisma.mediaAttachment.findFirst({
            where: {
                mediaId: id,
                entityType: validatedEntityType,
                entityId,
            },
        });

        if (!attachment) {
            throw new NotFoundException(
                'Media attachment not found',
            );
        }

        await this.prisma.mediaAttachment.delete({
            where: {
                id: attachment.id,
            },
        });

        return {
            success: true,
        };
    }

    async reorder(
        id: number,
        entityType: string,
        entityId: number,
        sortOrder: number,
    ) {
        const validatedEntityType = this.validateEntityType(entityType);
        const attachment = await this.prisma.mediaAttachment.findFirst({
            where: {
                mediaId: id,
                entityType: validatedEntityType,
                entityId,
            },
        });

        if (!attachment) {
            throw new NotFoundException(
                'Media attachment not found',
            );
        }

        return this.prisma.mediaAttachment.update({
            where: {
                id: attachment.id,
            },
            data: {
                sortOrder,
            },
        });
    }

    private validateEntityType(entityType: string): MediaEntityType {
        if (!Object.values(MediaEntityType).includes(entityType as MediaEntityType)) {
            throw new BadRequestException(`Invalid media entity type: ${entityType}`);
        }

        return entityType as MediaEntityType;
    }
}
