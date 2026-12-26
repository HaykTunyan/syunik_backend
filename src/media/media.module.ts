
import { Module } from '@nestjs/common';
import { MediaController } from './media.controller.js';
import { MediaAdminController } from './media-admin.controller.js';
import { MediaService } from './media.service.js';

@Module({
    controllers: [MediaController, MediaAdminController],
    providers: [MediaService],
    exports: [MediaService],
})
export class MediaModule { }
