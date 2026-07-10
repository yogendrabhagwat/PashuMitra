import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { FarmsService } from './farms.service';
import { CreateShedDto } from './dto/create-shed.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';

@ApiTags('Sheds')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('sheds')
export class ShedsController {
  constructor(private farmsService: FarmsService) {}

  @Post()
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Create a new livestock shed on this farm' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Shed created successfully' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Shed code is already in use' })
  async createShed(
    @ActiveFarmId() farmId: string,
    @Body() createShedDto: CreateShedDto,
  ) {
    return this.farmsService.createShed(farmId, createShedDto);
  }

  @Get()
  @Permissions('VIEW_DASHBOARD') // All staff roles have dashboard access
  @ApiOperation({ summary: 'List all sheds in this farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Shed list retrieved successfully' })
  async getSheds(@ActiveFarmId() farmId: string) {
    return this.farmsService.getSheds(farmId);
  }

  @Get(':id')
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'Get details of a specific shed' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Shed details retrieved successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Shed not found in this farm context' })
  async getShed(
    @ActiveFarmId() farmId: string,
    @Param('id') shedId: string,
  ) {
    return this.farmsService.getShed(farmId, shedId);
  }

  @Put(':id')
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Update shed configuration details' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Shed updated successfully' })
  async updateShed(
    @ActiveFarmId() farmId: string,
    @Param('id') shedId: string,
    @Body() updateShedDto: CreateShedDto,
  ) {
    return this.farmsService.updateShed(farmId, shedId, updateShedDto);
  }

  @Delete(':id')
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Remove/delete a shed from the farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Shed deleted successfully' })
  async deleteShed(
    @ActiveFarmId() farmId: string,
    @Param('id') shedId: string,
  ) {
    return this.farmsService.deleteShed(farmId, shedId);
  }
}
