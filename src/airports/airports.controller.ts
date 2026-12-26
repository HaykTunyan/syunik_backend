import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AirportInquiriesService } from './airport-inquiries.service.js';
import { CreateAirportInquiryDto } from './dto/create-airport-inquiry.dto.js';

@ApiTags('airports')
@Controller('airports')
@UseGuards(ThrottlerGuard)
export class AirportsController {
  constructor(private readonly inquiries: AirportInquiriesService) {}

  @Throttle({ default: { limit: 3, ttl: 600000 } })
  @Post(':slug/inquiries')
  @ApiOperation({ summary: 'Submit a flight inquiry for an airport' })
  create(
    @Param('slug') slug: string,
    @Body() dto: CreateAirportInquiryDto,
  ) {
    return this.inquiries.create(slug, dto);
  }
}
