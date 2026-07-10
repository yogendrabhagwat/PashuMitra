import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateInventoryItemDto } from './dto/create-item.dto';
import { LogTransactionDto } from './dto/log-transaction.dto';
import { InventoryCategory, InventoryTransactionType, NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class InventoryService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  // ==========================================
  // INVENTORY ITEMS
  // ==========================================
  async createItem(farmId: string, dto: CreateInventoryItemDto) {
    const { name, category, unit, reorderLevel } = dto;

    return this.prisma.inventoryItem.create({
      data: {
        farmId,
        name,
        category,
        unit,
        reorderLevel,
        quantity: 0.0, // Starts at zero stock until stock-in transaction logged
      },
    });
  }

  async findAllItems(farmId: string, category?: InventoryCategory) {
    const where: any = {
      farmId,
    };

    if (category) {
      where.category = category;
    }

    return this.prisma.inventoryItem.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async findOneItem(farmId: string, id: string) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id },
      include: {
        transactions: { orderBy: { transactionDate: 'desc' }, take: 10 },
      },
    });

    if (!item || item.farmId !== farmId) {
      throw new NotFoundException('Inventory item not found in this farm context');
    }

    return item;
  }

  // ==========================================
  // INVENTORY TRANSACTIONS
  // ==========================================
  async logTransaction(farmId: string, dto: LogTransactionDto, userId: string) {
    const { inventoryItemId, type, quantity, cost, transactionDate, reference } = dto;

    // 1. Fetch item, check tenancy
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id: inventoryItemId },
    });

    if (!item || item.farmId !== farmId) {
      throw new NotFoundException('Inventory item not found in this farm context');
    }

    const currentQty = Number(item.quantity);
    let newQty = currentQty;

    // 2. Recalculate stock level
    if (type === InventoryTransactionType.STOCK_IN) {
      newQty = currentQty + quantity;
    } else if (type === InventoryTransactionType.STOCK_OUT) {
      newQty = currentQty - quantity;
      if (newQty < 0) {
        throw new BadRequestException(`Insufficient stock level. Available: ${currentQty} ${item.unit}. Requested output: ${quantity} ${item.unit}.`);
      }
    } else if (type === InventoryTransactionType.ADJUSTMENT) {
      newQty = quantity; // Adjust sets the absolute value
    }

    // 3. Execute in secure database transaction
    const [transactionRecord, updatedItem] = await this.prisma.$transaction([
      // Log transaction
      this.prisma.inventoryTransaction.create({
        data: {
          farmId,
          inventoryItemId,
          type,
          quantity,
          cost,
          transactionDate: new Date(transactionDate),
          reference: reference || null,
          performedById: userId,
        },
      }),
      // Update item balance
      this.prisma.inventoryItem.update({
        where: { id: inventoryItemId },
        data: { quantity: newQty },
      }),
    ]);

    // 4. Dispatch low stock alert if below threshold
    if (newQty <= Number(item.reorderLevel)) {
      await this.notificationsService.emit(
        farmId,
        userId,
        'Low Stock Warning',
        `${item.name} has fallen below reorder levels. Remaining: ${newQty.toFixed(1)} ${item.unit}. (Threshold: ${Number(item.reorderLevel)} ${item.unit})`,
        NotificationType.INVENTORY_LOW
      );
    }

    return {
      transaction: transactionRecord,
      item: updatedItem,
    };
  }

  async getTransactionHistory(farmId: string, itemId?: string) {
    const where: any = {
      farmId,
    };

    if (itemId) {
      where.inventoryItemId = itemId;
    }

    return this.prisma.inventoryTransaction.findMany({
      where,
      orderBy: { transactionDate: 'desc' },
      include: {
        inventoryItem: { select: { name: true, category: true, unit: true } },
        performedBy: { select: { firstName: true, lastName: true } },
      },
    });
  }
}
