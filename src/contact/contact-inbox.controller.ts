import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import { ContactInboxService } from './contact-inbox.service.js';
import {
  QueryInboxMessagesDto,
  UpdateInboxMessageDto,
} from './dto/contact-inbox.dto.js';

@ApiTags('contact-admin')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin/contact')
export class ContactInboxController {
  constructor(private readonly inbox: ContactInboxService) {}

  @Get('messages')
  @ApiOperation({ summary: 'List and filter contact inbox messages' })
  listMessages(@Query() query: QueryInboxMessagesDto) {
    return this.inbox.listMessages(query);
  }

  @Get('messages/:id')
  @ApiOperation({ summary: 'Get a single contact inbox message by ID' })
  getMessage(@Param('id', ParseIntPipe) id: number) {
    return this.inbox.getMessage(id);
  }

  @Patch('messages/:id')
  @ApiOperation({
    summary: 'Update contact message status/adminNote and sync handled flag',
  })
  updateMessage(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInboxMessageDto,
  ) {
    return this.inbox.updateMessage(id, dto);
  }

  @Delete('messages/:id')
  @ApiOperation({ summary: 'Delete a contact inbox message by ID' })
  deleteMessage(@Param('id', ParseIntPipe) id: number) {
    return this.inbox.deleteMessage(id);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get contact inbox aggregate statistics' })
  getStats() {
    return this.inbox.getStats();
  }
}
