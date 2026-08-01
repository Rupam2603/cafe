import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/api-guard';

export async function GET() {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  try {
    const inventory = await prisma.inventoryItem.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(inventory);
  } catch {
    return NextResponse.json([]);
  }
}

export async function PATCH(request: Request) {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  try {
    const body = await request.json();
    const { id, addAmount } = body;

    const amount = parseFloat(addAmount);
    if (!Number.isFinite(amount)) {
      return NextResponse.json({ error: 'Invalid restock amount' }, { status: 400 });
    }

    const item = await prisma.inventoryItem.findUnique({ where: { id } });
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const updated = await prisma.inventoryItem.update({
      where: { id },
      data: {
        stockQuantity: Math.max(0, item.stockQuantity + amount),
        lastRestocked: new Date(),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update inventory' }, { status: 500 });
  }
}
