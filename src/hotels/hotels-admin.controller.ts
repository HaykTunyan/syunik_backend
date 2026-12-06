import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard.js';
import {
  CreateHotelDto,
  QueryAdminHotelsDto,
  UpdateHotelDto,
} from './dto/hotel-admin.dto.js';
import { HotelsAdminService } from './hotels-admin.service.js';

@ApiTags('hotels-admin')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin/hotels')
export class HotelsAdminController {
  constructor(private readonly hotelsAdmin: HotelsAdminService) {}

  @Get()
  @ApiOperation({ summary: 'List all hotels (including unpublished) for admin' })
  findAll(@Query() query: QueryAdminHotelsDto) {
    return this.hotelsAdmin.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get raw bilingual hotel record by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsAdmin.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new hotel' })
  create(@Body() dto: CreateHotelDto) {
    return this.hotelsAdmin.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing hotel' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateHotelDto,
  ) {
    return this.hotelsAdmin.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a hotel' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsAdmin.remove(id);
  }
}
