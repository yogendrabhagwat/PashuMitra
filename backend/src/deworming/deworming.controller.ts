import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { DewormingService } from './deworming.service';
import { CreateDewormingDto } from './dto/create-deworming.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';

@ApiTags('Deworming')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('deworming')
export class DewormingController {
  constructor(private dewormingService: DewormingService) {}

  @Post()
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Administer a dewormer medicine and schedule the next booster due date' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Deworming record logged successfully' })
  async create(
    @ActiveFarmId() farmId: string,
    @Body() dto: CreateDewormingDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.dewormingService.create(farmId, dto, user.id);
  }

  @Get()
  @Permissions('VIEW_HEALTH')
  @ApiOperation({ summary: 'List deworming logs or schedules' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Deworming records retrieved successfully' })
  async findAll(
    @ActiveFarmId() farmId: string,
    @Query('animalId') animalId?: string,
    @Query('upcoming') upcoming?: string,
  ) {
    return this.dewormingService.findAll(farmId, { animalId, upcoming });
  }

  @Delete(':id')
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Remove a deworming record' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Deworming record deleted successfully' })
  async remove(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.dewormingService.remove(farmId, id);
  }
}
