import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  HotelLangDto,
  QueryHotelMarkersDto,
  QueryHotelsDto,
  QueryNearbyHotelsDto,
  RecommendHotelsDto,
} from './dto/hotel.dto.js';
import { HotelsService } from './hotels.service.js';

@ApiTags('hotels')
@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotels: HotelsService) {}

  @Get()
  @ApiOperation({
    summary: 'List, filter, and paginate hotels (shared Website & Mobile endpoint)',
  })
  findAll(@Query() query: QueryHotelsDto) {
    return this.hotels.findAll(query);
  }

  @Get('markers')
  @ApiOperation({
    summary: 'Lightweight hotel map markers with optional viewport bounds',
  })
  markers(@Query() query: QueryHotelMarkersDto) {
    return this.hotels.markers(query);
  }

  @Get('nearby')
  @ApiOperation({
    summary: 'Find nearby hotels by coordinates, city slug, or place slug',
  })
  nearby(@Query() query: QueryNearbyHotelsDto) {
    return this.hotels.findNearby(query);
  }

  @Get('filters')
  @ApiOperation({
    summary: 'Available hotel filter facets (cities, propertyTypes, stars, amenities, priceRange)',
  })
  filters(@Query() { lang }: HotelLangDto) {
    return this.hotels.getFilters(lang);
  }

  @Get('recommend')
  @ApiOperation({
    summary: 'Structured hotel recommendations for AI assistant and smart search',
  })
  recommend(@Query() query: RecommendHotelsDto) {
    return this.hotels.recommend(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Get full hotel details and nearby stays by slug',
  })
  findOne(@Param('slug') slug: string, @Query() { lang }: HotelLangDto) {
    return this.hotels.findBySlug(slug, lang);
  }
}
