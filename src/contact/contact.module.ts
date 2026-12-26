import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ContactController } from './contact.controller.js';
import { ContactInboxController } from './contact-inbox.controller.js';
import { ContactInboxService } from './contact-inbox.service.js';
import { ContactService } from './contact.service.js';
import { ContactSettingsController } from './contact-settings.controller.js';
import { ContactSettingsService } from './contact-settings.service.js';

@Module({
    imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }])],
    controllers: [
        ContactController,
        ContactInboxController,
        ContactSettingsController,
    ],
    providers: [ContactService, ContactInboxService, ContactSettingsService],
})
export class ContactModule { }