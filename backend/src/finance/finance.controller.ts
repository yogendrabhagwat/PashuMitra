import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import type { UserPayload } from '../common/decorators/active-user.decorator';
import { FinancialType, FinancialCategory } from '@prisma/client';

@ApiTags('Financial Ledger')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('finance')
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Post()
  @Permissions('MANAGE_FINANCE')
  @ApiOperation({ summary: 'Log a new cash flow income or expense transaction' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Transaction recorded successfully' })
  async create(
    @ActiveFarmId() farmId: string,
    @Body() dto: CreateTransactionDto,
    @ActiveUser() user: UserPayload,
  ) {
    return this.financeService.create(farmId, dto, user.id);
  }

  @Get()
  @Permissions('VIEW_FINANCE')
  @ApiOperation({ summary: 'Query the general ledger with optional type and category filters' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Ledger list retrieved successfully' })
  async findAll(
    @ActiveFarmId() farmId: string,
    @Query('type') type?: FinancialType,
    @Query('category') category?: FinancialCategory,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.financeService.findAll(farmId, { type, category, page, limit });
  }

  @Delete(':id')
  @Permissions('MANAGE_FINANCE')
  @ApiOperation({ summary: 'Delete a ledger transaction log entry' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Ledger transaction successfully deleted' })
  async remove(
    @ActiveFarmId() farmId: string,
    @Param('id') id: string,
  ) {
    return this.financeService.remove(farmId, id);
  }
}
