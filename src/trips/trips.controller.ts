import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { TripsService } from './trips.service.js';
import {
  CuratedTripLangDto,
  GenerateTripPlanDto,
  QueryCuratedTripsDto,
  SaveTripDto,
} from './dto/trip.dto.js';

@ApiTags('trips')
@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  /**
   * Generates a custom route dynamically for any city, place, or user coordinates.
   */
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('generate')
  generate(@Body() dto: GenerateTripPlanDto) {
    return this.tripsService.generateTrip(dto);
  }

  /**
   * Saves a generated trip and returns a shareable link/code.
   */
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Post('save')
  save(@Body() dto: SaveTripDto) {
    return this.tripsService.saveTrip(dto);
  }

  /**
   * Retrieves a saved trip by its shareable code.
   */
  @Get('share/:code')
  getShared(@Param('code') code: string) {
    return this.tripsService.getSharedTrip(code);
  }

  /**
   * Returns list of curated trips / itineraries for cities in Syunik.
   */
  @Get('curated')
  findCurated(@Query() query: QueryCuratedTripsDto) {
    return this.tripsService.findCuratedTrips(query);
  }

  /**
   * Returns full detail of a specific curated itinerary by its slug.
   */
  @Get('curated/:slug')
  findCuratedBySlug(
    @Param('slug') slug: string,
    @Query() { lang }: CuratedTripLangDto,
  ) {
    return this.tripsService.findCuratedTripBySlug(slug, lang);
  }
}
