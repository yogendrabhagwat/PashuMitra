import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { CreateHealthRecordDto } from './dto/create-health-record.dto';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';
import { HealthStatus } from '@prisma/client';

@ApiTags('Medical Health')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('health')
export class HealthController {
  constructor(private healthService: HealthService) {}

  @Post()
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Log a new animal sickness diagnosis / health treatment' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Medical record logged successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Target animal not found' })
  async create(
    @ActiveFarmId() farmId: string,
    @Body() createDto: CreateHealthRecordDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.healthService.create(farmId, createDto, user.id);
  }

  @Get()
  @Permissions('VIEW_HEALTH')
  @ApiOperation({ summary: 'Query health treatment records with optional status and animal filters' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Medical records checklist retrieved' })
  async findAll(
    @ActiveFarmId() farmId: string,
    @Query('animalId') animalId?: string,
    @Query('status') status?: HealthStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.healthService.findAll(farmId, { animalId, status, page, limit });
  }

  @Get(':id')
  @Permissions('VIEW_HEALTH')
  @ApiOperation({ summary: 'Get details of a specific medical log entry' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Medical log details retrieved' })
  async findOne(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.healthService.findOne(farmId, id);
  }

  @Put(':id')
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Update medical log entry (symptoms, drugs, recover status)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Medical record successfully updated' })
  async update(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateHealthRecordDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.healthService.update(farmId, id, updateDto, user.id);
  }

  @Delete(':id')
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Delete a medical log entry' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Medical record successfully deleted' })
  async remove(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.healthService.remove(farmId, id);
  }
}
