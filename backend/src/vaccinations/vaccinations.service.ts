import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateVaccinationDto } from './dto/create-vaccination.dto';

@Injectable()
export class VaccinationsService {
  constructor(private prisma: PrismaService) {}

  async create(farmId: string, dto: CreateVaccinationDto, userId: string) {
    const { animalId, vaccineName, administeredAt, dueDate, batchNumber } = dto;

    // Validate animal tenancy
    const animal = await this.prisma.animal.findFirst({
      where: { id: animalId, farmId, deletedAt: null },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found in this farm context');
    }

    return this.prisma.vaccination.create({
      data: {
        farmId,
        animalId,
        vaccineName,
        administeredAt: new Date(administeredAt),
        dueDate: dueDate ? new Date(dueDate) : null,
        batchNumber: batchNumber || null,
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

    return this.prisma.vaccination.findMany({
      where,
      orderBy: { administeredAt: 'desc' },
      include: {
        animal: { select: { earTag: true, name: true } },
        administeredBy: { select: { firstName: true, lastName: true } },
      },
    });
  }

  async remove(farmId: string, id: string) {
    const record = await this.prisma.vaccination.findUnique({
      where: { id },
    });

    if (!record || record.farmId !== farmId) {
      throw new NotFoundException('Vaccination record not found');
    }

    return this.prisma.vaccination.delete({
      where: { id },
    });
  }
}
