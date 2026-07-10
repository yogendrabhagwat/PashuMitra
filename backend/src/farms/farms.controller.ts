import { Controller, Post, Get, Delete, Body, Param, Req, UseGuards, HttpStatus, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { FarmsService } from './farms.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { AssignUserDto } from './dto/assign-user.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';

@ApiTags('Farms')
@ApiBearerAuth('JWT-auth')
@Controller('farms')
export class FarmsController {
  constructor(private farmsService: FarmsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new farm tenant (User becomes FARM_OWNER)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Farm created successfully' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Farm code is already in use' })
  async createFarm(
    @Body() createFarmDto: CreateFarmDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.farmsService.createFarm(createFarmDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all farms the logged in user belongs to' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Farms list retrieved successfully' })
  async getUserFarms(@ActiveUser() user: UserPayload) {
    return this.farmsService.getUserFarms(user.id);
  }

  @Post('assign')
  @UseGuards(TenantGuard, PermissionGuard)
  @Permissions('MANAGE_FARM_USERS')
  @ApiHeader({
    name: 'X-Farm-ID',
    description: 'Active Farm UUID',
    required: true,
  })
  @ApiOperation({ summary: 'Assign a staff member (Vet/Worker/Manager) to this farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Staff member successfully assigned' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Staff member email not found in system' })
  async assignUser(
    @ActiveFarmId() farmId: string,
    @Body() assignUserDto: AssignUserDto,
  ) {
    return this.farmsService.assignUser(farmId, assignUserDto);
  }

  @Delete('assign/:userId')
  @UseGuards(TenantGuard, PermissionGuard)
  @Permissions('MANAGE_FARM_USERS')
  @ApiHeader({
    name: 'X-Farm-ID',
    description: 'Active Farm UUID',
    required: true,
  })
  @ApiOperation({ summary: 'Unassign staff member from this farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Staff member successfully unassigned' })
  async unassignUser(
    @ActiveFarmId() farmId: string,
    @Param('userId') targetUserId: string,
  ) {
    return this.farmsService.unassignUser(farmId, targetUserId);
  }

  @Get('users')
  @UseGuards(TenantGuard, PermissionGuard)
  @Permissions('MANAGE_FARM_USERS')
  @ApiHeader({
    name: 'X-Farm-ID',
    description: 'Active Farm UUID',
    required: true,
  })
  @ApiOperation({ summary: 'Get all users/staff assigned to this farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Staff list retrieved successfully' })
  async getFarmUsers(@ActiveFarmId() farmId: string) {
    return this.farmsService.getFarmUsers(farmId);
  }
}
