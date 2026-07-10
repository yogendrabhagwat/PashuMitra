import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async generateCsv(farmId: string, type: 'ANIMALS' | 'FINANCIAL' | 'INVENTORY') {
    if (type === 'ANIMALS') {
      const items = await this.prisma.animal.findMany({
        where: { farmId, deletedAt: null },
        include: { 
          shed: { select: { name: true } },
          pen: { select: { name: true } }
        },
        orderBy: { earTag: 'asc' },
      });

      const headers = ['ID', 'Ear Tag', 'Name', 'Species', 'Breed', 'Gender', 'Status', 'Birth Date', 'Weight (kg)', 'Shed Enclosure', 'Pen Partition'];
      const rows = items.map(item => [
        item.id,
        item.earTag,
        item.name || '',
        item.species,
        item.breed || '',
        item.gender,
        item.status,
        item.dateOfBirth ? item.dateOfBirth.toISOString().split('T')[0] : '',
        item.currentWeight ? item.currentWeight.toString() : '',
        item.shed?.name || 'Unassigned',
        item.pen?.name || 'Unassigned',
      ]);

      return this.formatCsv(headers, rows);
    } 

    if (type === 'FINANCIAL') {
      const items = await this.prisma.financialTransaction.findMany({
        where: { farmId },
        include: { recordedBy: { select: { firstName: true, lastName: true } } },
        orderBy: { transactionDate: 'desc' },
      });

      const headers = ['ID', 'Date', 'Type', 'Category', 'Amount ($)', 'Description', 'Recorded By'];
      const rows = items.map(item => [
        item.id,
        item.transactionDate.toISOString().split('T')[0],
        item.type,
        item.category,
        item.amount.toString(),
        item.description || '',
        item.recordedBy ? `${item.recordedBy.firstName} ${item.recordedBy.lastName}` : '',
      ]);

      return this.formatCsv(headers, rows);
    }

    if (type === 'INVENTORY') {
      const items = await this.prisma.inventoryItem.findMany({
        where: { farmId },
        orderBy: { name: 'asc' },
      });

      const headers = ['ID', 'Item Name', 'Category', 'Current Qty', 'Unit', 'Reorder Warning Limit'];
      const rows = items.map(item => [
        item.id,
        item.name,
        item.category,
        item.quantity.toString(),
        item.unit,
        item.reorderLevel.toString(),
      ]);

      return this.formatCsv(headers, rows);
    }

    throw new BadRequestException('Invalid report type specified');
  }

  private formatCsv(headers: string[], rows: string[][]): string {
    const csvContent = [
      headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')),
    ].join('\r\n');
    return csvContent;
  }
}
