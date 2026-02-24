import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '../src/auth/constants/permissions';

const prisma = new PrismaClient();

async function main() {
  // Create default tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Tenant',
      slug: 'default',
    },
  });

  // Create roles with proper permissions
  const adminRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'Admin', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.ADMIN],
    },
    create: {
      name: 'Admin',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.ADMIN],
    },
  });

  const pmRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'Project Manager', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.PM],
    },
    create: {
      name: 'Project Manager',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.PM],
    },
  });

  const superRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'Superintendent', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.SUPERINTENDENT],
    },
    create: {
      name: 'Superintendent',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.SUPERINTENDENT],
    },
  });

  const warehouseRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'Warehouse Manager', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.WAREHOUSE_MANAGER],
    },
    create: {
      name: 'Warehouse Manager',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.WAREHOUSE_MANAGER],
    },
  });

  const executiveRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'Executive', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.EXECUTIVE],
    },
    create: {
      name: 'Executive',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.EXECUTIVE],
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name_tenantId: { name: 'User', tenantId: tenant.id } },
    update: {
      permissions: [...DEFAULT_ROLE_PERMISSIONS.USER],
    },
    create: {
      name: 'User',
      tenantId: tenant.id,
      permissions: [...DEFAULT_ROLE_PERMISSIONS.USER],
    },
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email_tenantId: { email: 'admin@fieldops.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'admin@fieldops.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      roleId: adminRole.id,
      tenantId: tenant.id,
    },
  });

  // Create sample project
  const project = await prisma.project.create({
    data: {
      name: 'Downtown Office Building',
      description: 'New 20-story office complex',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      status: 'active',
      startDate: new Date('2024-01-01'),
      tenantId: tenant.id,
    },
  });

  // Create cost codes
  const costCodes = await Promise.all([
    prisma.costCode.create({
      data: {
        code: '10-100',
        description: 'Labor - Excavation',
        projectId: project.id,
        tenantId: tenant.id,
      },
    }),
    prisma.costCode.create({
      data: {
        code: '10-200',
        description: 'Labor - Foundation',
        projectId: project.id,
        tenantId: tenant.id,
      },
    }),
  ]);

  // Create locations
  const warehouse = await prisma.location.create({
    data: {
      name: 'Main Warehouse',
      type: 'warehouse',
      address: '456 Storage Lane',
      tenantId: tenant.id,
    },
  });

  const jobsite = await prisma.location.create({
    data: {
      name: 'Downtown Jobsite',
      type: 'jobsite',
      address: '123 Main St',
      tenantId: tenant.id,
      parentId: warehouse.id,
    },
  });

  // Create inventory items
  const items = await Promise.all([
    prisma.inventoryItem.create({
      data: {
        sku: 'EXC-001',
        name: 'Excavator CAT 390F',
        category: 'Equipment',
        unit: 'unit',
        type: 'asset',
        qrCode: 'QR-EXC-001',
        tenantId: tenant.id,
      },
    }),
    prisma.inventoryItem.create({
      data: {
        sku: 'BLK-001',
        name: 'Concrete Blocks',
        category: 'Materials',
        unit: 'pallet',
        type: 'consumable',
        lowStockThreshold: 5,
        tenantId: tenant.id,
      },
    }),
  ]);

  // Create inventory assignments
  await Promise.all([
    prisma.inventoryAssignment.create({
      data: {
        itemId: items[0].id,
        locationId: warehouse.id,
        quantity: 1,
      },
    }),
    prisma.inventoryAssignment.create({
      data: {
        itemId: items[1].id,
        locationId: warehouse.id,
        quantity: 50,
      },
    }),
  ]);

  // Create equipment
  await prisma.equipment.create({
    data: {
      name: 'Excavator CAT 390F',
      model: '390F',
      serialNumber: 'CAT-2024-001',
      type: 'Heavy Equipment',
      status: 'operational',
      purchaseDate: new Date('2023-01-01'),
      tenantId: tenant.id,
    },
  });

  // Create safety checklist
  const checklist = await prisma.safetyChecklist.create({
    data: {
      name: 'Daily Safety Inspection',
      tenantId: tenant.id,
      items: {
        create: [
          { question: 'All safety equipment present?', order: 1 },
          { question: 'Site boundaries marked?', order: 2 },
          { question: 'Hazards identified?', order: 3 },
        ],
      },
    },
  });

  console.log('✅ Database seeding completed!');
  console.log('\n📊 Default Login:');
  console.log('Email: admin@fieldops.com');
  console.log('Password: password123');
  console.log(`Tenant ID: ${tenant.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
