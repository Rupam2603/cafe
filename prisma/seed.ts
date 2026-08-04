import { PrismaClient } from '@prisma/client';
import { INITIAL_MENU_ITEMS, INITIAL_INVENTORY, INITIAL_RESERVATIONS, INITIAL_ORDERS } from '../src/lib/seed-data';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Aura Artisan Cafe database...');

  // Seed Users
  const passwordHash = await hash('password123', 12);

  await prisma.user.upsert({
    where: { email: 'customer@aura.cafe' },
    update: {},
    create: {
      id: 'user-customer-1',
      name: 'Demo Customer',
      email: 'customer@aura.cafe',
      phone: '+91 98765 43210',
      password: passwordHash,
      role: 'customer',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@aura.cafe' },
    update: {},
    create: {
      id: 'user-admin-1',
      name: 'Admin User',
      email: 'admin@aura.cafe',
      password: passwordHash,
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'staff@aura.cafe' },
    update: {},
    create: {
      id: 'user-staff-1',
      name: 'Staff Member',
      email: 'staff@aura.cafe',
      password: passwordHash,
      role: 'staff',
    },
  });

  // Seed Menu Items
  for (const item of INITIAL_MENU_ITEMS) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      // Refresh image on re-seed so stale/broken image URLs get corrected
      // without clobbering admin edits to name/price/description/etc.
      update: { image: item.image },
      create: {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        available: item.available,
        dietary: item.dietary,
        calories: item.calories,
        prepTime: item.prepTime,
        featured: item.featured,
      },
    });
  }

  // Seed Inventory
  for (const inv of INITIAL_INVENTORY) {
    await prisma.inventoryItem.upsert({
      where: { id: inv.id },
      update: {},
      create: {
        id: inv.id,
        name: inv.name,
        category: inv.category,
        stockQuantity: inv.stockQuantity,
        unit: inv.unit,
        minThreshold: inv.minThreshold,
        costPerUnit: inv.costPerUnit,
        supplier: inv.supplier,
      },
    });
  }

  // Seed Reservations
  for (const res of INITIAL_RESERVATIONS) {
    await prisma.reservation.upsert({
      where: { id: res.id },
      update: {},
      create: {
        id: res.id,
        resNumber: res.resNumber,
        name: res.name,
        email: res.email,
        phone: res.phone,
        date: res.date,
        time: res.time,
        partySize: res.partySize,
        seatingArea: res.seatingArea,
        specialRequest: res.specialRequest,
        status: res.status,
      },
    });
  }

  // Seed Orders
  for (const ord of INITIAL_ORDERS) {
    await prisma.order.upsert({
      where: { id: ord.id },
      update: {},
      create: {
        id: ord.id,
        orderNumber: ord.orderNumber,
        customerName: ord.customerName,
        email: ord.email,
        phone: ord.phone,
        type: ord.type,
        status: ord.status,
        totalAmount: ord.totalAmount,
        taxAmount: ord.taxAmount,
        tipAmount: ord.tipAmount,
        address: ord.address,
        notes: ord.notes,
        paymentStatus: ord.paymentStatus,
        paymentMethod: ord.paymentMethod,
        items: {
          create: ord.items.map((item) => ({
            id: item.id,
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            options: item.options,
          })),
        },
      },
    });
  }

  console.log('Database seeding completed successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
