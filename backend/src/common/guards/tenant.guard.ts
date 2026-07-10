import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = ctxToRequest(context);
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('User is not authenticated');
    }

    // 1. Extract X-Farm-ID header
    const farmId = request.headers['x-farm-id'] as string;
    
    if (!farmId) {
      throw new BadRequestException('X-Farm-ID header is required for this resource');
    }

    // 2. Load the user's permissions globally and see if they are a SUPER_ADMIN
    // Check if the user is a SUPER_ADMIN (Platform level check)
    // A SUPER_ADMIN role doesn't strictly need a UserFarm association to access a farm, they have platform-wide access
    const superAdminRole = await this.prisma.role.findFirst({
      where: { name: 'SUPER_ADMIN' },
    });

    const isGlobalSuperAdmin = await this.prisma.userFarm.findFirst({
      where: {
        userId: user.id,
        roleId: superAdminRole?.id,
      },
    });

    if (isGlobalSuperAdmin) {
      // Allow access and attach farm info
      request.farmId = farmId;
      request.farmRole = 'SUPER_ADMIN';
      
      // Load all permissions for SUPER_ADMIN
      const allPermissions = await this.prisma.permission.findMany();
      request.farmPermissions = allPermissions.map((p) => p.name);
      return true;
    }

    // 3. For normal users, check UserFarm association
    const userFarm = await this.prisma.userFarm.findFirst({
      where: {
        userId: user.id,
        farmId: farmId,
      },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!userFarm) {
      throw new ForbiddenException('You do not have access to this farm (Tenant Isolation)');
    }

    // 4. Attach farm context to request
    request.farmId = farmId;
    request.farmRole = userFarm.role.name;
    request.farmPermissions = userFarm.role.permissions.map((rp) => rp.permission.name);

    return true;
  }
}

function ctxToRequest(context: ExecutionContext) {
  return context.switchToHttp().getRequest();
}
