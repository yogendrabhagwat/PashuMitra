import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateHealthRecordDto } from './dto/create-health-record.dto';
import { UpdateHealthRecordDto } from './dto/update-health-record.dto';
import { HealthStatus, AnimalStatus } from '@prisma/client';

@Injectable()
export class HealthService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // CREATE HEALTH RECORD
  // ==========================================
  async create(farmId: string, createDto: CreateHealthRecordDto, userId: string) {
    const { animalId, diagnosedAt, symptoms, diagnosis, treatment, status } = createDto;

    // 1. Validate animal belongs to active farm tenant
    const animal = await this.prisma.animal.findFirst({
      where: { id: animalId, farmId, deletedAt: null },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found in this farm context');
    }

    const resolvedStatus = status || HealthStatus.UNDER_TREATMENT;

    // 2. Create the health log
    const record = await this.prisma.healthRecord.create({
      data: {
        farmId,
        animalId,
        diagnosedAt: new Date(diagnosedAt),
        symptoms,
        diagnosis,
        treatment,
        veterinarianId: userId, // The logging professional
        status: resolvedStatus,
      },
    });

    // 3. Auto-update animal status to SICK if under treatment
    if (resolvedStatus === HealthStatus.UNDER_TREATMENT) {
      await this.prisma.animal.update({
        where: { id: animalId },
        data: { status: AnimalStatus.SICK },
      });
    }

    return record;
  }

  // ==========================================
  // READ HEALTH RECORDS
  // ==========================================
  async findAll(farmId: string, query: {
    animalId?: string;
    status?: HealthStatus;
    page?: number;
    limit?: number;
  }) {
    const { animalId, status, page = 1, limit = 20 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: any = {
      farmId,
    };

    if (animalId) {
      where.animalId = animalId;
    }
    if (status) {
      where.status = status;
    }

    const [items, total] = await Promise.all([
      this.prisma.healthRecord.findMany({
        where,
        skip,
        take,
        orderBy: { diagnosedAt: 'desc' },
        include: {
          animal: { select: { earTag: true, name: true, species: true, breed: true } },
          veterinarian: { select: { firstName: true, lastName: true } },
        },
      }),
      this.prisma.healthRecord.count({ where }),
    ]);

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    };
  }

  // ==========================================
  // GET SPECIFIC HEALTH RECORD
  // ==========================================
  async findOne(farmId: string, id: string) {
    const record = await this.prisma.healthRecord.findUnique({
      where: { id },
      include: {
        animal: { select: { earTag: true, name: true } },
        veterinarian: { select: { firstName: true, lastName: true } },
      },
    });

    if (!record || record.farmId !== farmId) {
      throw new NotFoundException('Medical health record not found');
    }

    return record;
  }

  // ==========================================
  // UPDATE HEALTH RECORD
  // ==========================================
  async update(farmId: string, id: string, updateDto: UpdateHealthRecordDto, userId: string) {
    const record = await this.findOne(farmId, id); // validates tenancy

    const { symptoms, diagnosis, treatment, status, diagnosedAt } = updateDto;

    const updatedRecord = await this.prisma.healthRecord.update({
      where: { id },
      data: {
        symptoms: symptoms !== undefined ? symptoms : record.symptoms,
        diagnosis: diagnosis !== undefined ? diagnosis : record.diagnosis,
        treatment: treatment !== undefined ? treatment : record.treatment,
        status: status || record.status,
        diagnosedAt: diagnosedAt ? new Date(diagnosedAt) : record.diagnosedAt,
        veterinarianId: userId,
      },
    });

    // Handle Animal status updates based on recovered state
    if (status && status !== record.status) {
      if (status === HealthStatus.RECOVERED) {
        // Check if there are other active illness logs for this animal
        const activeIllnesses = await this.prisma.healthRecord.count({
          where: {
            animalId: record.animalId,
            status: HealthStatus.UNDER_TREATMENT,
            id: { not: id },
          },
        });

        // If no other active treatment log is running, make the animal ACTIVE again
        if (activeIllnesses === 0) {
          await this.prisma.animal.update({
            where: { id: record.animalId },
            data: { status: AnimalStatus.ACTIVE },
          });
        }
      } else if (status === HealthStatus.UNDER_TREATMENT) {
        // If changed back to under treatment, make sure animal is marked SICK
        await this.prisma.animal.update({
          where: { id: record.animalId },
          data: { status: AnimalStatus.SICK },
        });
      }
    }

    return updatedRecord;
  }

  // ==========================================
  // DELETE HEALTH RECORD
  // ==========================================
  async remove(farmId: string, id: string) {
    const record = await this.findOne(farmId, id); // validates tenancy
    
    const result = await this.prisma.healthRecord.delete({
      where: { id },
    });

    // Check if we need to restore animal status
    const activeIllnesses = await this.prisma.healthRecord.count({
      where: {
        animalId: record.animalId,
        status: HealthStatus.UNDER_TREATMENT,
      },
    });

    if (activeIllnesses === 0) {
      await this.prisma.animal.update({
        where: { id: record.animalId },
        data: { status: AnimalStatus.ACTIVE },
      });
    }

    return result;
  }
}
