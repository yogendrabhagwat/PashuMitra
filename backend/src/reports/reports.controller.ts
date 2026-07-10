import { Controller, Get, Query, Res, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { TenantGuard } from '../common/guards/tenant.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permissions } from '../common/decorators/permissions.decorator';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';
import type { Response } from 'express';

@ApiTags('Reports & Exports')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard, PermissionGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('export')
  @Permissions('VIEW_DASHBOARD') // Managers, Owners, Super Admins can compile exports
  @ApiOperation({ summary: 'Generate and download an audit CSV spreadsheet report' })
  @ApiResponse({ status: HttpStatus.OK, description: 'CSV file download stream' })
  async exportCsv(
    @ActiveFarmId() farmId: string,
    @Query('type') type: 'ANIMALS' | 'FINANCIAL' | 'INVENTORY',
    @Res() res: Response,
  ) {
    const csvContent = await this.reportsService.generateCsv(farmId, type);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="pashumitra_${type.toLowerCase()}_report.csv"`);
    
    return res.status(HttpStatus.OK).send(csvContent);
  }
}
