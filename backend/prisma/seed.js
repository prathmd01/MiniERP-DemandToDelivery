import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ROLES = [
  'ADMIN',
  'SALES',
  'PURCHASE',
  'MANUFACTURING',
  'INVENTORY_MANAGER',
  'BUSINESS_OWNER',
];

async function main() {
  console.log('🌱 Seeding database...');

  for (const roleName of ROLES) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    });
  }
  console.log('✓ Roles seeded');

  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@erp.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@erp.com',
      password: hashedPassword,
      roleId: adminRole.id,
    },
  });
  console.log('✓ Admin user seeded:', adminUser.email);

  const product = await prisma.product.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Wooden Table',
      salesPrice: 4999.99,
      costPrice: 2500.0,
      procurementStrategy: 'MTS',
      procurementType: 'BUY',
    },
  });
  console.log('✓ Product seeded:', product.name);

  const inventory = await prisma.inventory.upsert({
    where: { productId: product.id },
    update: {},
    create: {
      productId: product.id,
      onHandQty: 100,
      reservedQty: 0,
      freeToUseQty: 100,
    },
  });
  console.log('✓ Inventory seeded: onHandQty =', Number(inventory.onHandQty));

  console.log('\n✅ Seed completed successfully!');
  console.log('\nDemo credentials:');
  console.log('  Email: admin@erp.com');
  console.log('  Password: admin123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
