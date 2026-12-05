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
  CreateRestaurantDto,
  QueryAdminRestaurantsDto,
  UpdateRestaurantDto,
} from './dto/restaurant-admin.dto.js';
import { RestaurantsAdminService } from './restaurants-admin.service.js';

@ApiTags('restaurants-admin')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('admin/restaurants')
export class RestaurantsAdminController {
  constructor(private readonly restaurantsAdmin: RestaurantsAdminService) {}

  @Get()
  @ApiOperation({ summary: 'List all restaurants (including unpublished) for admin' })
  findAll(@Query() query: QueryAdminRestaurantsDto) {
    return this.restaurantsAdmin.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get raw bilingual restaurant record by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsAdmin.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new restaurant' })
  create(@Body() dto: CreateRestaurantDto) {
    return this.restaurantsAdmin.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing restaurant' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRestaurantDto,
  ) {
    return this.restaurantsAdmin.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a restaurant' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsAdmin.remove(id);
  }
}
