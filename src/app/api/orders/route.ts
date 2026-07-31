import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_ORDERS } from '@/lib/seed-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let orders = await prisma.order.findMany({
      include: { items: { include: { menuItem: true } } },
      orderBy: { createdAt: 'desc' },
    });

    if (orders.length === 0) {
      orders = INITIAL_ORDERS as any;
    }

    return NextResponse.json(orders, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch {
    return NextResponse.json(INITIAL_ORDERS, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AURA-${randomNum}`;

    const newOrder = await prisma.order.create({
      data: {
        orderNumber,
        customerName: body.customerName,
        email: body.email,
        phone: body.phone,
        type: body.type || 'pickup',
        status: 'preparing',
        totalAmount: parseFloat(body.totalAmount),
        taxAmount: parseFloat(body.taxAmount || '0'),
        tipAmount: parseFloat(body.tipAmount || '0'),
        address: body.address || '',
        notes: body.notes || '',
        paymentStatus: body.paymentStatus || 'paid',
        paymentMethod: body.paymentMethod || 'credit_card',
        items: {
          create: body.items.map((item: any) => ({
            menuItemId: item.menuItemId || item.id,
            quantity: item.quantity,
            unitPrice: parseFloat(item.price),
            options: JSON.stringify(item.options || {}),
          })),
        },
      },
      include: { items: { include: { menuItem: true } } },
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}
