import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateDewormingDto } from './dto/create-deworming.dto';

@Injectable()
export class DewormingService {
  constructor(private prisma: PrismaService) {}

  async create(farmId: string, dto: CreateDewormingDto, userId: string) {
    const { animalId, medicineName, administeredAt, dosage, dueDate } = dto;

    // Validate animal tenancy
    const animal = await this.prisma.animal.findFirst({
      where: { id: animalId, farmId, deletedAt: null },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found in this farm context');
    }

    return this.prisma.deworming.create({
      data: {
        farmId,
        animalId,
        medicineName,
        administeredAt: new Date(administeredAt),
        dosage,
        dueDate: dueDate ? new Date(dueDate) : null,
        administeredById: userId,
      },
    });
  }

  async findAll(farmId: string, query: { animalId?: string; upcoming?: string }) {
    const { animalId, upcoming } = query;

    const where: any = {
      farmId,
    };

    if (animalId) {
      where.animalId = animalId;
    }

    if (upcoming === 'true') {
      where.dueDate = {
        gte: new Date(),
      };
    }

    return this.prisma.deworming.findMany({
      where,
      orderBy: { administeredAt: 'desc' },
      include: {
        animal: { select: { earTag: true, name: true } },
        administeredBy: { select: { firstName: true, lastName: true } },
      },
    });
  }

  async remove(farmId: string, id: string) {
    const record = await this.prisma.deworming.findUnique({
      where: { id },
    });

    if (!record || record.farmId !== farmId) {
      throw new NotFoundException('Deworming record not found');
    }

    return this.prisma.deworming.delete({
      where: { id },
    });
  }
}
