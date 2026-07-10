import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { FinancialType, FinancialCategory } from '@prisma/client';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async create(farmId: string, dto: CreateTransactionDto, userId: string) {
    const { type, category, amount, transactionDate, description } = dto;

    return this.prisma.financialTransaction.create({
      data: {
        farmId,
        type,
        category,
        amount,
        transactionDate: new Date(transactionDate),
        description: description || null,
        recordedById: userId,
      },
    });
  }

  async findAll(farmId: string, query: {
    type?: FinancialType;
    category?: FinancialCategory;
    page?: number;
    limit?: number;
  }) {
    const { type, category, page = 1, limit = 20 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: any = {
      farmId,
    };

    if (type) {
      where.type = type;
    }
    if (category) {
      where.category = category;
    }

    const [items, total] = await Promise.all([
      this.prisma.financialTransaction.findMany({
        where,
        skip,
        take,
        orderBy: { transactionDate: 'desc' },
        include: {
          recordedBy: { select: { firstName: true, lastName: true } },
        },
      }),
      this.prisma.financialTransaction.count({ where }),
    ]);

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  async remove(farmId: string, id: string) {
    const record = await this.prisma.financialTransaction.findUnique({
      where: { id },
    });

    if (!record || record.farmId !== farmId) {
      throw new NotFoundException('Financial transaction not found');
    }

    return this.prisma.financialTransaction.delete({
      where: { id },
    });
  }
}
