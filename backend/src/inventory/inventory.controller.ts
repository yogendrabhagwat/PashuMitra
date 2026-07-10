import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateInventoryItemDto } from './dto/create-item.dto';
import { LogTransactionDto } from './dto/log-transaction.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';
import { InventoryCategory } from '@prisma/client';

@ApiTags('Inventory Stock')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post()
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Register a new stock ledger catalog item (starts at 0 quantity)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Catalog item created' })
  async createItem(
    @ActiveFarmId() farmId: string,
    @Body() dto: CreateInventoryItemDto,
  ) {
    return this.inventoryService.createItem(farmId, dto);
  }

  @Get()
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'List all stock ledger items on the farm with optional category filter' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Stock catalog retrieved' })
  async findAllItems(
    @ActiveFarmId() farmId: string,
    @Query('category') category?: InventoryCategory,
  ) {
    return this.inventoryService.findAllItems(farmId, category);
  }

  @Get('item/:id')
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get details of a specific inventory item with recent history' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Catalog details retrieved' })
  async findOneItem(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.inventoryService.findOneItem(farmId, id);
  }

  @Post('transaction')
  @Permissions('MANAGE_INVENTORY')
  @ApiOperation({ summary: 'Log a stock transaction (Stock-In, Stock-Out, Adjustment)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Transaction logged and stock level updated' })
  async logTransaction(
    @ActiveFarmId() farmId: string,
    @Body() dto: LogTransactionDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.inventoryService.logTransaction(farmId, dto, user.id);
  }

  @Get('transactions')
  @Permissions('VIEW_INVENTORY')
  @ApiOperation({ summary: 'Get historical audit logs of all stock changes' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Audit history retrieved' })
  async getTransactionHistory(
    @ActiveFarmId() farmId: string,
    @Query('itemId') itemId?: string,
  ) {
    return this.inventoryService.getTransactionHistory(farmId, itemId);
  }
}
