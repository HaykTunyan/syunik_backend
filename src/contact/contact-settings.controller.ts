import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ContactSettingsService } from './contact-settings.service.js';
import {
  CreateSocialLinkDto,
  UpdateContactInfoDto,
  UpdateSocialLinkDto,
  UpdateWorkingHoursDto,
} from './dto/contact-settings.dto.js';

@ApiTags('contact-admin')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin/contact')
export class ContactSettingsController {
  constructor(private readonly settings: ContactSettingsService) {}

  @Get('info')
  @ApiOperation({ summary: 'Get admin contact info, working hours, and social links' })
  getInfo() {
    return this.settings.getInfo();
  }

  @Patch('info')
  @ApiOperation({ summary: 'Update contact.email, contact.phone, and contact.address' })
  updateInfo(@Body() dto: UpdateContactInfoDto) {
    return this.settings.updateInfo(dto);
  }

  @Put('working-hours')
  @ApiOperation({ summary: 'Update working hours days inside a transaction' })
  replaceWorkingHours(@Body() dto: UpdateWorkingHoursDto) {
    return this.settings.replaceWorkingHours(dto);
  }

  @Get('social-links')
  @ApiOperation({ summary: 'List all social links (including unpublished)' })
  listSocialLinks() {
    return this.settings.listSocialLinks();
  }

  @Post('social-links')
  @ApiOperation({ summary: 'Create a social link' })
  createSocialLink(@Body() dto: CreateSocialLinkDto) {
    return this.settings.createSocialLink(dto);
  }

  @Patch('social-links/:id')
  @ApiOperation({ summary: 'Update a social link' })
  updateSocialLink(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSocialLinkDto,
  ) {
    return this.settings.updateSocialLink(id, dto);
  }

  @Delete('social-links/:id')
  @ApiOperation({ summary: 'Delete a social link' })
  deleteSocialLink(@Param('id', ParseIntPipe) id: number) {
    return this.settings.deleteSocialLink(id);
  }
}
