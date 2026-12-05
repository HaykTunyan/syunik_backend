import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RestaurantsService } from './restaurants.service.js';
import {
  QueryNearbyRestaurantsDto,
  QueryRestaurantMarkersDto,
  QueryRestaurantsDto,
  RecommendRestaurantsDto,
  RestaurantLangDto,
} from './dto/restaurant.dto.js';

@ApiTags('restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Get()
  @ApiOperation({
    summary: 'List and filter restaurants (shared Mobile & Web endpoint)',
  })
  findAll(@Query() query: QueryRestaurantsDto) {
    return this.restaurants.findAll(query);
  }

  @Get('markers')
  @ApiOperation({
    summary: 'Lightweight restaurant map markers with optional viewport bounds',
  })
  markers(@Query() query: QueryRestaurantMarkersDto) {
    return this.restaurants.markers(query);
  }

  @Get('nearby')
  @ApiOperation({
    summary: 'Find nearby restaurants by GPS coordinates, city slug, or place slug',
  })
  nearby(@Query() query: QueryNearbyRestaurantsDto) {
    return this.restaurants.findNearby(query);
  }

  @Get('filters')
  @ApiOperation({
    summary: 'Available filter facets (cities, cuisines, dietary options, tags)',
  })
  filters(@Query() { lang }: RestaurantLangDto) {
    return this.restaurants.getFilters(lang);
  }

  @Get('recommend')
  @ApiOperation({
    summary: 'Structured restaurant recommendations for AI assistant and smart search',
  })
  recommend(@Query() query: RecommendRestaurantsDto) {
    return this.restaurants.recommend(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Get full restaurant details and nearby restaurant suggestions by slug',
  })
  findOne(@Param('slug') slug: string, @Query() { lang }: RestaurantLangDto) {
    return this.restaurants.findBySlug(slug, lang);
  }
}
