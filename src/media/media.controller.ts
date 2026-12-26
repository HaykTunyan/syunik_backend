
import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
} from '@nestjs/common';
import { MediaService } from './media.service.js';

@Controller('media')
export class MediaController {
    constructor(private readonly mediaService: MediaService) { }

    @Get('entity/:entityType/:entityId')
    findByEntity(
        @Param('entityType') entityType: string,
        @Param('entityId', ParseIntPipe) entityId: number,
    ) {
        return this.mediaService.findByEntity(entityType, entityId);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.mediaService.findOne(id);
    }
}
