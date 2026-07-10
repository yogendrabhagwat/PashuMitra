import { Controller, Get, Put, Post, Param, Query, Sse, MessageEvent, UseGuards, UnauthorizedException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService, NotificationEvent } from './notifications.service';
import { JwtService } from '@nestjs/jwt';
import { TenantGuard } from '../common/guards/tenant.guard';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';
import { Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@ApiTags('Real-time Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private notificationsService: NotificationsService,
    private jwtService: JwtService,
  ) {}

  // ==========================================
  // REAL-TIME SERVER-SENT EVENTS (SSE) STREAM
  // ==========================================
  @Sse('sse')
  @ApiOperation({ summary: 'Subscribe to real-time alerts server push stream' })
  sse(@Query('token') token?: string): Observable<MessageEvent> {
    if (!token) {
      throw new UnauthorizedException('Authentication token query parameter required for SSE subscription');
    }

    try {
      // Decode and verify JWT token
      const payload: UserPayload = this.jwtService.verify(token);
      
      // Filter stream based on recipient userId
      return this.notificationsService.getAlertsObservable().pipe(
        filter((event: NotificationEvent) => event.userId === payload.id),
        map((event: NotificationEvent) => ({
          data: event,
        })),
      );
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }

  // ==========================================
  // HISTORICAL NOTIFICATIONS
  // ==========================================
  @Get()
  @ApiBearerAuth('JWT-auth')
  @ApiHeader({ name: 'X-Farm-ID', required: true })
  @UseGuards(TenantGuard)
  @ApiOperation({ summary: 'Get recent notification logs history' })
  async getNotifications(
    @ActiveFarmId() farmId: string,
    @ActiveUser() user: UserPayload,
  ) {
    return this.notificationsService.findAll(farmId, user.id);
  }

  @Put(':id/read')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(TenantGuard)
  @ApiOperation({ summary: 'Mark an alert as read' })
  async markRead(
    @Param('id') id: string,
    @ActiveUser() user: UserPayload,
  ) {
    return this.notificationsService.markAsRead(id, user.id);
  }

  @Post('read-all')
  @ApiBearerAuth('JWT-auth')
  @ApiHeader({ name: 'X-Farm-ID', required: true })
  @UseGuards(TenantGuard)
  @ApiOperation({ summary: 'Mark all alerts as read' })
  async readAll(
    @ActiveFarmId() farmId: string,
    @ActiveUser() user: UserPayload,
  ) {
    return this.notificationsService.markAllAsRead(farmId, user.id);
  }
}
