import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_INVENTORY } from '@/lib/seed-data';

export async function GET() {
  try {
    let inventory = await prisma.inventoryItem.findMany({
      orderBy: { name: 'asc' },
    });
    if (inventory.length === 0) {
      inventory = INITIAL_INVENTORY as any;
    }
    return NextResponse.json(inventory);
  } catch {
    return NextResponse.json(INITIAL_INVENTORY);
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, addAmount } = body;

    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data: {
        stockQuantity: item.stockQuantity + parseFloat(addAmount),
        lastRestocked: new Date(),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update inventory' }, { status: 500 });
  }
}
