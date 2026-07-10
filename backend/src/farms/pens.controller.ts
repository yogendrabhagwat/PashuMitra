import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { FarmsService } from './farms.service';
import { CreatePenDto } from './dto/create-pen.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';

@ApiTags('Pens')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('pens')
export class PensController {
  constructor(private farmsService: FarmsService) {}

  @Post()
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Create a new livestock pen inside a shed' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Pen created successfully' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Target shed does not belong to your farm' })
  async createPen(
    @ActiveFarmId() farmId: string,
    @Body() createPenDto: CreatePenDto,
  ) {
    return this.farmsService.createPen(farmId, createPenDto);
  }

  @Get('shed/:shedId')
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'List all pens inside a specific shed' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Pens list retrieved successfully' })
  async getPensInShed(
    @ActiveFarmId() farmId: string,
    @Param('shedId') shedId: string,
  ) {
    return this.farmsService.getPensInShed(farmId, shedId);
  }

  @Get(':id')
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'Get details of a specific pen' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Pen details retrieved successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Pen not found in this farm context' })
  async getPen(
    @ActiveFarmId() farmId: string,
    @Param('id') penId: string,
  ) {
    return this.farmsService.getPen(farmId, penId);
  }

  @Put(':id')
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Update pen details (name, capacity)' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Pen updated successfully' })
  async updatePen(
    @ActiveFarmId() farmId: string,
    @Param('id') penId: string,
    @Body() updatePenDto: Omit<CreatePenDto, 'shedId'>,
  ) {
    return this.farmsService.updatePen(farmId, penId, updatePenDto);
  }

  @Delete(':id')
  @Permissions('MANAGE_SHEDS_PENS')
  @ApiOperation({ summary: 'Delete/remove a pen from the farm' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Pen deleted successfully' })
  async deletePen(
    @ActiveFarmId() farmId: string,
    @Param('id') penId: string,
  ) {
    return this.farmsService.deletePen(farmId, penId);
  }
}
