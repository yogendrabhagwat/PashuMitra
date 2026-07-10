import { Injectable, ConflictException, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAnimalDto } from './dto/create-animal.dto';
import { UpdateAnimalDto } from './dto/update-animal.dto';
import { Gender, AnimalStatus } from '@prisma/client';

@Injectable()
export class AnimalsService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // CREATE ANIMAL
  // ==========================================
  async create(farmId: string, createAnimalDto: CreateAnimalDto, userId: string) {
    const {
      earTag, name, rfid, species, breed, gender, color,
      dateOfBirth, birthWeight, currentWeight, status,
      shedId, penId, fatherId, motherId, photoUrl
    } = createAnimalDto;

    // 1. Verify earTag uniqueness on this farm
    const existing = await this.prisma.animal.findFirst({
      where: { farmId, earTag, deletedAt: null },
    });

    if (existing) {
      throw new ConflictException(`Animal with ear tag ${earTag} already exists on this farm`);
    }

    // 2. Validate RFID uniqueness globally if provided
    if (rfid) {
      const existingRfid = await this.prisma.animal.findFirst({
        where: { rfid, deletedAt: null },
      });
      if (existingRfid) {
        throw new ConflictException(`RFID microchip code ${rfid} is already registered to another animal`);
      }
    }

    // 3. Enclosure Tenant Validation (Shed / Pen)
    if (shedId) {
      const shed = await this.prisma.shed.findUnique({ where: { id: shedId } });
      if (!shed || shed.farmId !== farmId) {
        throw new ForbiddenException('Target shed is not registered to your farm');
      }
    }

    if (penId) {
      const pen = await this.prisma.pen.findUnique({
        where: { id: penId },
        include: { shed: true },
      });
      if (!pen || pen.shed.farmId !== farmId) {
        throw new ForbiddenException('Target pen is not registered to your farm');
      }
    }

    // 4. Lineage Validation
    if (fatherId) {
      const sire = await this.prisma.animal.findFirst({
        where: { id: fatherId, farmId, deletedAt: null },
      });
      if (!sire) {
        throw new NotFoundException('Father (Sire) record not found on this farm');
      }
      if (sire.gender === Gender.FEMALE) {
        throw new BadRequestException('Father (Sire) animal cannot be FEMALE');
      }
    }

    if (motherId) {
      const dam = await this.prisma.animal.findFirst({
        where: { id: motherId, farmId, deletedAt: null },
      });
      if (!dam) {
        throw new NotFoundException('Mother (Dam) record not found on this farm');
      }
      if (dam.gender === Gender.MALE) {
        throw new BadRequestException('Mother (Dam) animal cannot be MALE');
      }
    }

    // 5. Get Farm Code for QR Generation
    const farm = await this.prisma.farm.findUnique({ where: { id: farmId } });
    const farmCode = farm ? farm.code : 'FARM';
    const qrCode = `PM-${farmCode}-${earTag.toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // 6. DB Write
    const animal = await this.prisma.animal.create({
      data: {
        farmId,
        shedId: shedId || null,
        penId: penId || null,
        earTag,
        name: name || null,
        rfid: rfid || null,
        qrCode,
        species: species.toLowerCase(),
        breed: breed || null,
        gender,
        color: color || null,
        dateOfBirth: new Date(dateOfBirth),
        birthWeight,
        currentWeight,
        status: status || AnimalStatus.ACTIVE,
        fatherId: fatherId || null,
        motherId: motherId || null,
        photoUrl: photoUrl || null,
        createdById: userId,
        updatedById: userId,
      },
    });

    // 7. Write Initial Weight Record if specified
    if (currentWeight) {
      await this.prisma.weightRecord.create({
        data: {
          animalId: animal.id,
          weight: currentWeight,
          recordedAt: new Date(),
          recordedById: userId,
        },
      });
    }

    return animal;
  }

  // ==========================================
  // READ ANIMALS LIST (with filters & search)
  // ==========================================
  async findAll(farmId: string, query: {
    search?: string;
    species?: string;
    breed?: string;
    gender?: Gender;
    status?: AnimalStatus;
    shedId?: string;
    penId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) {
    const {
      search, species, breed, gender, status, shedId, penId,
      sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20
    } = query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build filter query
    const where: any = {
      farmId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { earTag: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { rfid: { contains: search, mode: 'insensitive' } },
        { breed: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (species) {
      where.species = species.toLowerCase();
    }
    if (breed) {
      where.breed = { contains: breed, mode: 'insensitive' };
    }
    if (gender) {
      where.gender = gender;
    }
    if (status) {
      where.status = status;
    }
    if (shedId) {
      where.shedId = shedId;
    }
    if (penId) {
      where.penId = penId;
    }

    // Build orderBy
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const [items, total] = await Promise.all([
      this.prisma.animal.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          shed: { select: { name: true, code: true } },
          pen: { select: { name: true } },
        },
      }),
      this.prisma.animal.count({ where }),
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
  // GET SPECIFIC ANIMAL DETAILS
  // ==========================================
  async findOne(farmId: string, id: string) {
    const animal = await this.prisma.animal.findUnique({
      where: { id },
      include: {
        shed: true,
        pen: true,
        father: { select: { id: true, earTag: true, name: true, breed: true } },
        mother: { select: { id: true, earTag: true, name: true, breed: true } },
        weightRecords: { orderBy: { recordedAt: 'desc' }, take: 10 },
      },
    });

    if (!animal || animal.farmId !== farmId || animal.deletedAt !== null) {
      throw new NotFoundException('Livestock animal record not found');
    }

    return animal;
  }

  // ==========================================
  // UPDATE ANIMAL DETAILS
  // ==========================================
  async update(farmId: string, id: string, updateAnimalDto: UpdateAnimalDto, userId: string) {
    const animal = await this.findOne(farmId, id); // verifies tenancy

    const {
      earTag, name, rfid, species, breed, gender, color,
      dateOfBirth, birthWeight, currentWeight, status,
      shedId, penId, fatherId, motherId, photoUrl
    } = updateAnimalDto;

    // Check earTag conflicts
    if (earTag && earTag !== animal.earTag) {
      const conflict = await this.prisma.animal.findFirst({
        where: { farmId, earTag, deletedAt: null },
      });
      if (conflict) {
        throw new ConflictException(`Ear tag code ${earTag} already exists on this farm`);
      }
    }

    // Check Enclosures
    if (shedId && shedId !== animal.shedId) {
      const shed = await this.prisma.shed.findUnique({ where: { id: shedId } });
      if (!shed || shed.farmId !== farmId) {
        throw new ForbiddenException('Target shed is not registered to your farm');
      }
    }

    if (penId && penId !== animal.penId) {
      const pen = await this.prisma.pen.findUnique({
        where: { id: penId },
        include: { shed: true },
      });
      if (!pen || pen.shed.farmId !== farmId) {
        throw new ForbiddenException('Target pen is not registered to your farm');
      }
    }

    // Validate Parents
    if (fatherId && fatherId !== animal.fatherId) {
      if (fatherId === id) throw new BadRequestException('An animal cannot be its own father');
      const sire = await this.prisma.animal.findFirst({ where: { id: fatherId, farmId, deletedAt: null } });
      if (!sire) throw new NotFoundException('Father record not found on this farm');
      if (sire.gender === Gender.FEMALE) throw new BadRequestException('Father animal cannot be FEMALE');
    }

    if (motherId && motherId !== animal.motherId) {
      if (motherId === id) throw new BadRequestException('An animal cannot be its own mother');
      const dam = await this.prisma.animal.findFirst({ where: { id: motherId, farmId, deletedAt: null } });
      if (!dam) throw new NotFoundException('Mother record not found on this farm');
      if (dam.gender === Gender.MALE) throw new BadRequestException('Mother animal cannot be MALE');
    }

    // Weight Logger trigger
    if (currentWeight && currentWeight !== Number(animal.currentWeight)) {
      await this.prisma.weightRecord.create({
        data: {
          animalId: id,
          weight: currentWeight,
          recordedAt: new Date(),
          recordedById: userId,
        },
      });
    }

    return this.prisma.animal.update({
      where: { id },
      data: {
        shedId: shedId !== undefined ? (shedId || null) : animal.shedId,
        penId: penId !== undefined ? (penId || null) : animal.penId,
        earTag: earTag || animal.earTag,
        name: name !== undefined ? (name || null) : animal.name,
        rfid: rfid !== undefined ? (rfid || null) : animal.rfid,
        species: species ? species.toLowerCase() : animal.species,
        breed: breed !== undefined ? (breed || null) : animal.breed,
        gender: gender || animal.gender,
        color: color !== undefined ? (color || null) : animal.color,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : animal.dateOfBirth,
        birthWeight: birthWeight !== undefined ? birthWeight : animal.birthWeight,
        currentWeight: currentWeight !== undefined ? currentWeight : animal.currentWeight,
        status: status || animal.status,
        fatherId: fatherId !== undefined ? (fatherId || null) : animal.fatherId,
        motherId: motherId !== undefined ? (motherId || null) : animal.motherId,
        photoUrl: photoUrl !== undefined ? (photoUrl || null) : animal.photoUrl,
        updatedById: userId,
      },
    });
  }

  // ==========================================
  // SOFT DELETE ANIMAL
  // ==========================================
  async remove(farmId: string, id: string, userId: string) {
    await this.findOne(farmId, id); // verifies tenancy
    return this.prisma.animal.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedById: userId,
      },
    });
  }

  // ==========================================
  // 7-GENERATION PEDIGREE LINEAGE ALGORITHM
  // ==========================================
  async getPedigree(farmId: string, id: string, depth: number = 7) {
    await this.findOne(farmId, id); // validates tenancy
    
    // Cycle-safe resolver call
    return this.resolveAncestors(id, 0, depth, new Set<string>());
  }

  private async resolveAncestors(animalId: string, currentDepth: number, maxDepth: number, visited: Set<string>): Promise<any> {
    if (currentDepth >= maxDepth || !animalId || visited.has(animalId)) {
      return null;
    }

    // Add to path tracker to prevent cyclical lineage references
    const pathTracker = new Set(visited);
    pathTracker.add(animalId);

    const animal = await this.prisma.animal.findUnique({
      where: { id: animalId },
      select: {
        id: true,
        earTag: true,
        name: true,
        species: true,
        breed: true,
        gender: true,
        status: true,
        photoUrl: true,
        fatherId: true,
        motherId: true,
      },
    });

    if (!animal) return null;

    // Concurrently fetch Sire and Dam recursively
    const [father, mother] = await Promise.all([
      animal.fatherId ? this.resolveAncestors(animal.fatherId, currentDepth + 1, maxDepth, pathTracker) : Promise.resolve(null),
      animal.motherId ? this.resolveAncestors(animal.motherId, currentDepth + 1, maxDepth, pathTracker) : Promise.resolve(null),
    ]);

    return {
      id: animal.id,
      earTag: animal.earTag,
      name: animal.name,
      species: animal.species,
      breed: animal.breed,
      gender: animal.gender,
      status: animal.status,
      photoUrl: animal.photoUrl,
      father,
      mother,
    };
  }
}
