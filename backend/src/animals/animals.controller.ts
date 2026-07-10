import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { AnimalsService } from './animals.service';
import { CreateAnimalDto } from './dto/create-animal.dto';
import { UpdateAnimalDto } from './dto/update-animal.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';
import { Gender, AnimalStatus } from '@prisma/client';

@ApiTags('Livestock Animals')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('animals')
export class AnimalsController {
  constructor(private animalsService: AnimalsService) {}

  @Post()
  @Permissions('MANAGE_ANIMALS')
  @ApiOperation({ summary: 'Register a new animal to the farm' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Animal registered successfully' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Ear tag or RFID is already registered' })
  async create(
    @ActiveFarmId() farmId: string,
    @Body() createAnimalDto: CreateAnimalDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.animalsService.create(farmId, createAnimalDto, user.id);
  }

  @Get()
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'Query animals with search, filter, and sorting options' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Livestock catalog list retrieved' })
  async findAll(
    @ActiveFarmId() farmId: string,
    @Query('search') search?: string,
    @Query('species') species?: string,
    @Query('breed') breed?: string,
    @Query('gender') gender?: Gender,
    @Query('status') status?: AnimalStatus,
    @Query('shedId') shedId?: string,
    @Query('penId') penId?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.animalsService.findAll(farmId, {
      search, species, breed, gender, status, shedId, penId, sortBy, sortOrder, page, limit
    });
  }

  @Get(':id')
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'Get details of a specific animal' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Livestock details retrieved' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Livestock animal not found' })
  async findOne(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.animalsService.findOne(farmId, id);
  }

  @Put(':id')
  @Permissions('MANAGE_ANIMALS')
  @ApiOperation({ summary: 'Update animal details' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Animal details updated' })
  async update(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
    @Body() updateAnimalDto: UpdateAnimalDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.animalsService.update(farmId, id, updateAnimalDto, user.id);
  }

  @Delete(':id')
  @Permissions('MANAGE_ANIMALS')
  @ApiOperation({ summary: 'Soft delete an animal from the farm catalog' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Animal soft deleted' })
  async remove(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
    @ActiveUser() user: UserPayload,
  ) {
    return this.animalsService.remove(farmId, id, user.id);
  }

  @Get(':id/pedigree')
  @Permissions('VIEW_DASHBOARD')
  @ApiOperation({ summary: 'Generate the 7-generation pedigree ancestor tree for an animal' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Pedigree tree structure resolved' })
  async getPedigree(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
    @Query('depth') depth?: number,
  ) {
    const resolveDepth = depth ? Number(depth) : 7;
    return this.animalsService.getPedigree(farmId, id, resolveDepth);
  }
}
