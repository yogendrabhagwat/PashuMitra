import { Controller, Get, Req, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { TenantGuard } from '../common/guards/tenant.guard';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';

@ApiTags('Dashboard')
@ApiBearerAuth('JWT-auth')
@Controller('dashboard')
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get()
  @UseGuards(TenantGuard)
  @ApiHeader({
    name: 'X-Farm-ID',
    description: 'Active Farm UUID (Tenant context)',
    required: true,
  })
  @ApiOperation({ summary: 'Get customized dashboard metrics based on user tenant role' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Aggregated dashboard details retrieved successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Missing active farm header context' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden farm context' })
  async getDashboard(
    @ActiveFarmId() farmId: string,
    @ActiveUser() user: UserPayload,
    @Req() request: any,
  ) {
    // Read the resolved role on this farm (attached by TenantGuard)
    const role = request.farmRole || 'WORKER';
    return this.dashboardService.getDashboardData(farmId, role, user.id);
  }
}
