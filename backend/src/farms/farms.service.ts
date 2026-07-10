import { Injectable, ConflictException, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { CreateShedDto } from './dto/create-shed.dto';
import { CreatePenDto } from './dto/create-pen.dto';
import { AssignUserDto } from './dto/assign-user.dto';

@Injectable()
export class FarmsService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // FARM MANAGEMENT
  // ==========================================

  async createFarm(createFarmDto: CreateFarmDto, userId: string) {
    const { name, code, address } = createFarmDto;

    // 1. Check if farm code is unique globally
    const existing = await this.prisma.farm.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (existing) {
      throw new ConflictException(`Farm with code ${code.toUpperCase()} already exists`);
    }

    // 2. Create the Farm
    const farm = await this.prisma.farm.create({
      data: {
        name,
        code: code.toUpperCase(),
        address,
      },
    });

    // 3. Assign the creator as FARM_OWNER
    const ownerRole = await this.prisma.role.findFirst({
      where: { name: 'FARM_OWNER' },
    });

    if (!ownerRole) {
      throw new BadRequestException('FARM_OWNER role is not initialized in the database');
    }

    await this.prisma.userFarm.create({
      data: {
        userId,
        farmId: farm.id,
        roleId: ownerRole.id,
      },
    });

    return farm;
  }

  async getUserFarms(userId: string) {
    const mappings = await this.prisma.userFarm.findMany({
      where: { userId },
      include: {
        farm: true,
        role: true,
      },
    });

    return mappings.map((m) => ({
      id: m.farm.id,
      name: m.farm.name,
      code: m.farm.code,
      address: m.farm.address,
      role: m.role.name,
    }));
  }

  // ==========================================
  // STAFF / USER ASSIGNMENTS (RBAC Mappings)
  // ==========================================

  async assignUser(farmId: string, assignUserDto: AssignUserDto) {
    const { email, roleName } = assignUserDto;

    // 1. Find User
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    // 2. Find Role
    const role = await this.prisma.role.findFirst({
      where: { name: roleName.toUpperCase() },
    });

    if (!role) {
      throw new BadRequestException(`Role ${roleName} does not exist`);
    }

    // Prevent assigning SUPER_ADMIN or ADMIN at farm-level directly
    if (['SUPER_ADMIN', 'ADMIN'].includes(role.name)) {
      throw new ForbiddenException('Cannot assign platform administration roles at farm level');
    }

    // 3. Create or update UserFarm record
    const existingMapping = await this.prisma.userFarm.findUnique({
      where: {
        userId_farmId: {
          userId: user.id,
          farmId,
        },
      },
    });

    if (existingMapping) {
      // Update role
      return this.prisma.userFarm.update({
        where: { id: existingMapping.id },
        data: { roleId: role.id },
        include: { user: { select: { firstName: true, lastName: true } }, role: true },
      });
    }

    return this.prisma.userFarm.create({
      data: {
        userId: user.id,
        farmId,
        roleId: role.id,
      },
      include: { user: { select: { firstName: true, lastName: true } }, role: true },
    });
  }

  async unassignUser(farmId: string, targetUserId: string) {
    const mapping = await this.prisma.userFarm.findUnique({
      where: {
        userId_farmId: {
          userId: targetUserId,
          farmId,
        },
      },
    });

    if (!mapping) {
      throw new NotFoundException('User is not assigned to this farm');
    }

    await this.prisma.userFarm.delete({
      where: { id: mapping.id },
    });

    return { success: true, message: 'User unassigned successfully' };
  }

  async getFarmUsers(farmId: string) {
    const mappings = await this.prisma.userFarm.findMany({
      where: { farmId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
          },
        },
        role: true,
      },
    });

    return mappings.map((m) => ({
      userId: m.user.id,
      email: m.user.email,
      firstName: m.user.firstName,
      lastName: m.user.lastName,
      isActive: m.user.isActive,
      role: m.role.name,
    }));
  }

  // ==========================================
  // SHED OPERATIONS
  // ==========================================

  async createShed(farmId: string, createShedDto: CreateShedDto) {
    const { name, code } = createShedDto;

    // Verify shed code is unique inside this farm
    const existing = await this.prisma.shed.findUnique({
      where: {
        farmId_code: {
          farmId,
          code: code.toUpperCase(),
        },
      },
    });

    if (existing) {
      throw new ConflictException(`Shed with code ${code.toUpperCase()} already exists on this farm`);
    }

    return this.prisma.shed.create({
      data: {
        farmId,
        name,
        code: code.toUpperCase(),
      },
    });
  }

  async getSheds(farmId: string) {
    return this.prisma.shed.findMany({
      where: { farmId },
      orderBy: { name: 'asc' },
    });
  }

  async getShed(farmId: string, shedId: string) {
    const shed = await this.prisma.shed.findUnique({
      where: { id: shedId },
    });

    if (!shed || shed.farmId !== farmId) {
      throw new NotFoundException('Shed not found in this farm context');
    }

    return shed;
  }

  async updateShed(farmId: string, shedId: string, updateShedDto: CreateShedDto) {
    const shed = await this.getShed(farmId, shedId); // validates tenancy
    
    // Check if new code conflicts with another shed
    if (updateShedDto.code.toUpperCase() !== shed.code) {
      const conflict = await this.prisma.shed.findUnique({
        where: {
          farmId_code: {
            farmId,
            code: updateShedDto.code.toUpperCase(),
          },
        },
      });

      if (conflict) {
        throw new ConflictException(`Shed with code ${updateShedDto.code.toUpperCase()} already exists`);
      }
    }

    return this.prisma.shed.update({
      where: { id: shedId },
      data: {
        name: updateShedDto.name,
        code: updateShedDto.code.toUpperCase(),
      },
    });
  }

  async deleteShed(farmId: string, shedId: string) {
    await this.getShed(farmId, shedId); // validates tenancy
    return this.prisma.shed.delete({
      where: { id: shedId },
    });
  }

  // ==========================================
  // PEN OPERATIONS
  // ==========================================

  async createPen(farmId: string, createPenDto: CreatePenDto) {
    const { shedId, name, capacity } = createPenDto;

    // Tenant Check: Ensure target shed belongs to this farm
    const shed = await this.prisma.shed.findUnique({
      where: { id: shedId },
    });

    if (!shed || shed.farmId !== farmId) {
      throw new ForbiddenException('Target shed is not part of this farm (Tenant Violation)');
    }

    return this.prisma.pen.create({
      data: {
        shedId,
        name,
        capacity,
      },
    });
  }

  async getPensInShed(farmId: string, shedId: string) {
    // Tenant Check
    await this.getShed(farmId, shedId);

    return this.prisma.pen.findMany({
      where: { shedId },
      orderBy: { name: 'asc' },
    });
  }

  async getPen(farmId: string, penId: string) {
    const pen = await this.prisma.pen.findUnique({
      where: { id: penId },
      include: { shed: true },
    });

    if (!pen || pen.shed.farmId !== farmId) {
      throw new NotFoundException('Pen not found in this farm context');
    }

    return pen;
  }

  async updatePen(farmId: string, penId: string, updatePenDto: Omit<CreatePenDto, 'shedId'>) {
    await this.getPen(farmId, penId); // validates tenancy
    
    return this.prisma.pen.update({
      where: { id: penId },
      data: {
        name: updatePenDto.name,
        capacity: updatePenDto.capacity,
      },
    });
  }

  async deletePen(farmId: string, penId: string) {
    await this.getPen(farmId, penId); // validates tenancy
    return this.prisma.pen.delete({
      where: { id: penId },
    });
  }
}
