import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { AttachMediaDto } from './dto/attach-media.dto.js';
import { CreateMediaDto } from './dto/create-media.dto.js';
import { UpdateMediaDto } from './dto/update-media.dto.js';
import { MediaService } from './media.service.js';

@ApiTags('media-admin')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin/media')
export class MediaAdminController {
    constructor(private readonly mediaService: MediaService) { }

    @Get()
    findAll() {
        return this.mediaService.findAll(true);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.mediaService.findOne(id);
    }

    @Post()
    create(@Body() dto: CreateMediaDto) {
        return this.mediaService.create(dto);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateMediaDto,
    ) {
        return this.mediaService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.mediaService.remove(id);
    }

    @Post(':id/attach')
    attach(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: AttachMediaDto,
    ) {
        return this.mediaService.attach(id, dto);
    }

    @Delete(':id/detach')
    detach(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: AttachMediaDto,
    ) {
        return this.mediaService.detach(id, dto.entityType, dto.entityId);
    }

    @Patch(':id/order')
    reorder(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: AttachMediaDto,
    ) {
        return this.mediaService.reorder(
            id,
            dto.entityType,
            dto.entityId,
            dto.sortOrder ?? 0,
        );
    }
}
