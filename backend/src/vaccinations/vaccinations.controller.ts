import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { VaccinationsService } from './vaccinations.service';
import { CreateVaccinationDto } from './dto/create-vaccination.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';

@ApiTags('Vaccinations')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('vaccinations')
export class VaccinationsController {
  constructor(private vaccinationsService: VaccinationsService) {}

  @Post()
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Administer a vaccination and schedule the next booster due date' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Vaccination record logged successfully' })
  async create(
    @ActiveFarmId() farmId: string,
    @Body() dto: CreateVaccinationDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.vaccinationsService.create(farmId, dto, user.id);
  }

  @Get()
  @Permissions('VIEW_HEALTH')
  @ApiOperation({ summary: 'List vaccination logs or booster schedules' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Vaccination records retrieved successfully' })
  async findAll(
    @ActiveFarmId() farmId: string,
    @Query('animalId') animalId?: string,
    @Query('upcoming') upcoming?: string,
  ) {
    return this.vaccinationsService.findAll(farmId, { animalId, upcoming });
  }

  @Delete(':id')
  @Permissions('MANAGE_HEALTH')
  @ApiOperation({ summary: 'Remove a vaccination record' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Vaccination record deleted successfully' })
  async remove(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.vaccinationsService.remove(farmId, id);
  }
}
