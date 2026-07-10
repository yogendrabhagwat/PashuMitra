import { PrismaClient, Gender, AnimalStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing data (optional but good for freshness)
  await prisma.rolePermission.deleteMany({});
  await prisma.userFarm.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.financialTransaction.deleteMany({});
  await prisma.inventoryTransaction.deleteMany({});
  await prisma.inventoryItem.deleteMany({});
  await prisma.birthRecord.deleteMany({});
  await prisma.pregnancyRecord.deleteMany({});
  await prisma.breedingRecord.deleteMany({});
  await prisma.deworming.deleteMany({});
  await prisma.vaccination.deleteMany({});
  await prisma.healthRecord.deleteMany({});
  await prisma.weightRecord.deleteMany({});
  await prisma.animal.deleteMany({});
  await prisma.pen.deleteMany({});
  await prisma.shed.deleteMany({});
  await prisma.farm.deleteMany({});
  await prisma.permission.deleteMany({});
  await prisma.role.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Define Permissions
  const permissionsList = [
    // Platform Level
    { name: 'MANAGE_FARMS', description: 'Create and edit all farms' },
    { name: 'MANAGE_SYSTEM_USERS', description: 'Manage platform admin users' },
    { name: 'VIEW_SYSTEM_AUDIT', description: 'View system-wide audit logs' },
    
    // Farm level
    { name: 'VIEW_DASHBOARD', description: 'View farm dashboard metrics' },
    { name: 'MANAGE_FARM_USERS', description: 'Manage farm-level staff and workers' },
    { name: 'MANAGE_SHEDS_PENS', description: 'Create and configure sheds and pens' },
    { name: 'MANAGE_ANIMALS', description: 'CRUD operations on livestock' },
    { name: 'MANAGE_HEALTH', description: 'Diagnose and register medical treatments' },
    { name: 'MANAGE_VACCINATIONS', description: 'Log vaccinations and deworming' },
    { name: 'MANAGE_BREEDING', description: 'Manage breeding cycles, pregnancy, and births' },
    { name: 'MANAGE_INVENTORY', description: 'Stock feed, medicines, and equipment' },
    { name: 'MANAGE_FINANCE', description: 'Record income, expenses, sales, and purchases' },
    { name: 'VIEW_REPORTS', description: 'Generate and download data sheets and PDF reports' },
    { name: 'MANAGE_SETTINGS', description: 'Modify farm details and configurations' },
  ];

  const dbPermissions: { [key: string]: string } = {};

  for (const perm of permissionsList) {
    const created = await prisma.permission.create({ data: perm });
    dbPermissions[perm.name] = created.id;
  }
  console.log(`Created ${Object.keys(dbPermissions).length} permissions.`);

  // 3. Define Roles & associate Permissions
  const rolesWithPerms = [
    {
      name: 'SUPER_ADMIN',
      description: 'Platform owner with full system access',
      permissions: Object.keys(dbPermissions), // all permissions
    },
    {
      name: 'ADMIN',
      description: 'Platform administrator',
      permissions: [
        'MANAGE_FARMS',
        'MANAGE_SYSTEM_USERS',
        'VIEW_SYSTEM_AUDIT',
      ],
    },
    {
      name: 'FARM_OWNER',
      description: 'Owner of the farm with full access to farm resources',
      permissions: [
        'VIEW_DASHBOARD',
        'MANAGE_FARM_USERS',
        'MANAGE_SHEDS_PENS',
        'MANAGE_ANIMALS',
        'MANAGE_HEALTH',
        'MANAGE_VACCINATIONS',
        'MANAGE_BREEDING',
        'MANAGE_INVENTORY',
        'MANAGE_FINANCE',
        'VIEW_REPORTS',
        'MANAGE_SETTINGS',
      ],
    },
    {
      name: 'FARM_MANAGER',
      description: 'Manager responsible for operations, inventory, and finance',
      permissions: [
        'VIEW_DASHBOARD',
        'MANAGE_FARM_USERS',
        'MANAGE_SHEDS_PENS',
        'MANAGE_ANIMALS',
        'MANAGE_HEALTH',
        'MANAGE_VACCINATIONS',
        'MANAGE_BREEDING',
        'MANAGE_INVENTORY',
        'MANAGE_FINANCE',
        'VIEW_REPORTS',
      ],
    },
    {
      name: 'VETERINARIAN',
      description: 'Medical health professional checking animals',
      permissions: [
        'VIEW_DASHBOARD',
        'MANAGE_ANIMALS',
        'MANAGE_HEALTH',
        'MANAGE_VACCINATIONS',
        'MANAGE_BREEDING',
        'VIEW_REPORTS',
      ],
    },
    {
      name: 'WORKER',
      description: 'Farm worker for daily tasks and basic logs',
      permissions: [
        'VIEW_DASHBOARD',
        'MANAGE_ANIMALS',
        'MANAGE_VACCINATIONS',
      ],
    },
  ];

  const dbRoles: { [key: string]: string } = {};

  for (const roleDef of rolesWithPerms) {
    const createdRole = await prisma.role.create({
      data: {
        name: roleDef.name,
        description: roleDef.description,
      },
    });
    dbRoles[roleDef.name] = createdRole.id;

    // Create associations
    for (const permName of roleDef.permissions) {
      await prisma.rolePermission.create({
        data: {
          roleId: createdRole.id,
          permissionId: dbPermissions[permName],
        },
      });
    }
  }
  console.log(`Created ${Object.keys(dbRoles).length} roles and mapped permissions.`);

  // 4. Create default users
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('Admin@123', saltRounds);

  // Default Platform Super Admin
  const defaultAdmin = await prisma.user.create({
    data: {
      email: 'admin@pashumitra.com',
      passwordHash: adminPasswordHash,
      firstName: 'Super',
      lastName: 'Administrator',
      isActive: true,
    },
  });

  // Default Farm Owner for testing
  const ownerPasswordHash = await bcrypt.hash('Owner@123', saltRounds);
  const defaultOwner = await prisma.user.create({
    data: {
      email: 'owner@pashumitra.com',
      passwordHash: ownerPasswordHash,
      firstName: 'Rajesh',
      lastName: 'Gaekwad',
      isActive: true,
    },
  });

  // Create a default test farm
  const defaultFarm = await prisma.farm.create({
    data: {
      name: 'Green Valley Dairy Farm',
      code: 'GVDF01',
      address: 'Plot 42, Hadapsar Industrial Estate, Pune, Maharashtra',
      isActive: true,
    },
  });

  // Map default owner to the default farm with FARM_OWNER role
  await prisma.userFarm.create({
    data: {
      userId: defaultOwner.id,
      farmId: defaultFarm.id,
      roleId: dbRoles['FARM_OWNER'],
    },
  });

  // Map admin to the default farm with SUPER_ADMIN role as well (for demo ease)
  await prisma.userFarm.create({
    data: {
      userId: defaultAdmin.id,
      farmId: defaultFarm.id,
      roleId: dbRoles['SUPER_ADMIN'],
    },
  });

  // Create default Shed and Pen
  const defaultShed = await prisma.shed.create({
    data: {
      farmId: defaultFarm.id,
      name: 'Shed A - Cows Enclosure',
      code: 'SHEDA',
    },
  });

  const defaultPen1 = await prisma.pen.create({
    data: {
      shedId: defaultShed.id,
      name: 'Pen 1 - Milking Cows',
      capacity: 20,
    },
  });

  const defaultPen2 = await prisma.pen.create({
    data: {
      shedId: defaultShed.id,
      name: 'Pen 2 - Dry Cows',
      capacity: 15,
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
