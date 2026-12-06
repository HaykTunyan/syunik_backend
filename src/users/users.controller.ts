import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { CurrentTraveler } from './current-traveler.decorator.js';
import {
  QueryFavoritesDto,
  QueryRecentlyViewedDto,
  RecordRecentlyViewedDto,
  RegisterPushDeviceDto,
  UpsertFavoriteDto,
  UpsertVisitedPlaceDto,
} from './dto/traveler-activity.dto.js';
import {
  LogoutDto,
  RefreshTokenDto,
  RegisterTravelerDto,
} from './dto/traveler-auth.dto.js';
import {
  TravelerLangQueryDto,
  UpdateTravelerPreferencesDto,
  UpdateTravelerProfileDto,
} from './dto/traveler-profile.dto.js';
import {
  type AuthenticatedTraveler,
  TravelerGuard,
} from './traveler.guard.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('register')
  @ApiOperation({
    summary: 'Register a new traveler account using only name and app-generated UUID clientId',
  })
  register(@Body() dto: RegisterTravelerDto) {
    return this.users.register(dto);
  }

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Exchange a valid refresh token for a fresh access + rotated refresh token pair',
  })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.users.refresh(dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke current or all traveler refresh sessions' })
  logout(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: LogoutDto,
  ) {
    return this.users.logout(traveler, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me')
  @ApiOperation({ summary: 'Get traveler profile, preferences, and activity stats' })
  getMe(@CurrentTraveler() traveler: AuthenticatedTraveler) {
    return this.users.getMe(traveler.id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Patch('me')
  @ApiOperation({ summary: 'Update traveler profile details' })
  updateProfile(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: UpdateTravelerProfileDto,
  ) {
    return this.users.updateProfile(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Delete('me')
  @ApiOperation({ summary: 'Permanently delete traveler account and all associated data' })
  deleteAccount(@CurrentTraveler() traveler: AuthenticatedTraveler) {
    return this.users.deleteAccount(traveler.id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/preferences')
  @ApiOperation({ summary: 'Get traveler app settings and travel preferences' })
  getPreferences(@CurrentTraveler() traveler: AuthenticatedTraveler) {
    return this.users.getPreferences(traveler.id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Patch('me/preferences')
  @ApiOperation({ summary: 'Update traveler app settings and travel preferences' })
  updatePreferences(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: UpdateTravelerPreferencesDto,
  ) {
    return this.users.updatePreferences(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/favorites')
  @ApiOperation({ summary: 'List traveler favorite places, cities, restaurants, hotels, or trips' })
  listFavorites(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Query() query: QueryFavoritesDto,
  ) {
    return this.users.listFavorites(traveler.id, query);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Post('me/favorites')
  @ApiOperation({ summary: 'Add or update a favorite item' })
  upsertFavorite(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: UpsertFavoriteDto,
  ) {
    return this.users.upsertFavorite(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Delete('me/favorites/:targetType/:targetId')
  @ApiOperation({ summary: 'Remove a favorite item' })
  removeFavorite(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Param('targetType') targetType: string,
    @Param('targetId', ParseIntPipe) targetId: number,
  ) {
    return this.users.removeFavorite(traveler.id, targetType, targetId);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/visited')
  @ApiOperation({ summary: 'List places visited by the traveler' })
  listVisitedPlaces(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Query() { lang }: TravelerLangQueryDto,
  ) {
    return this.users.listVisitedPlaces(traveler.id, lang);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Post('me/visited')
  @ApiOperation({ summary: 'Mark a place as visited (with optional rating and note)' })
  upsertVisitedPlace(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: UpsertVisitedPlaceDto,
  ) {
    return this.users.upsertVisitedPlace(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Delete('me/visited/:placeId')
  @ApiOperation({ summary: 'Remove a place from visited history' })
  removeVisitedPlace(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Param('placeId', ParseIntPipe) placeId: number,
  ) {
    return this.users.removeVisitedPlace(traveler.id, placeId);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/recently-viewed')
  @ApiOperation({ summary: 'List recently viewed items for the traveler' })
  listRecentlyViewed(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Query() query: QueryRecentlyViewedDto,
  ) {
    return this.users.listRecentlyViewed(traveler.id, query);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Post('me/recently-viewed')
  @ApiOperation({ summary: 'Record a recently viewed item' })
  recordRecentlyViewed(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: RecordRecentlyViewedDto,
  ) {
    return this.users.recordRecentlyViewed(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Delete('me/recently-viewed')
  @ApiOperation({ summary: 'Clear traveler recently viewed history' })
  clearRecentlyViewed(@CurrentTraveler() traveler: AuthenticatedTraveler) {
    return this.users.clearRecentlyViewed(traveler.id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/devices')
  @ApiOperation({ summary: 'List registered push notification devices' })
  listPushDevices(@CurrentTraveler() traveler: AuthenticatedTraveler) {
    return this.users.listPushDevices(traveler.id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Post('me/devices')
  @ApiOperation({ summary: 'Register or update a push notification device token' })
  registerPushDevice(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Body() dto: RegisterPushDeviceDto,
  ) {
    return this.users.registerPushDevice(traveler.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Delete('me/devices/:id')
  @ApiOperation({ summary: 'Unregister a push notification device' })
  removePushDevice(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.users.removePushDevice(traveler.id, id);
  }

  @ApiBearerAuth()
  @UseGuards(TravelerGuard)
  @Get('me/export')
  @ApiOperation({ summary: 'Export all traveler profile, preference, and activity data as JSON' })
  exportData(
    @CurrentTraveler() traveler: AuthenticatedTraveler,
    @Query() { lang }: TravelerLangQueryDto,
  ) {
    return this.users.exportData(traveler.id, lang);
  }
}
