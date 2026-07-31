import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emitToRoom } from '@/lib/socket';
import { auth } from '@/auth';
import { INITIAL_ORDERS } from '@/lib/seed-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let orders = await prisma.order.findMany({
      include: { items: { include: { menuItem: true } }, table: true },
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
    const session = await auth();
    const body = await request.json();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AURA-${randomNum}`;
    const loyaltyPointsRedeemed = parseInt(body.loyaltyPointsRedeemed || '0', 10);
    const loyaltyDiscountAmount = parseFloat(body.loyaltyDiscountAmount || '0');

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
        userId: session?.user?.id || null,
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

    // Loyalty: earn points on the order value and record any redeemed points
    // for logged-in users (parity with the Razorpay flow).
    const userId = session?.user?.id;
    if (userId) {
      const pointsEarned = Math.floor(parseFloat(body.totalAmount || '0'));
      if (pointsEarned > 0) {
        await prisma.loyaltyPoint.create({
          data: {
            userId,
            points: pointsEarned,
            type: 'earned',
            description: `Points earned on Order ${orderNumber}`,
            orderId: newOrder.id,
          },
        });
      }
      if (loyaltyPointsRedeemed > 0) {
        await prisma.loyaltyPoint.create({
          data: {
            userId,
            points: loyaltyPointsRedeemed,
            type: 'redeemed',
            description: `Points redeemed on Order ${orderNumber} (₹${loyaltyDiscountAmount || 0} off)`,
            orderId: newOrder.id,
          },
        });
      }
    }

    // Gift card: deduct the applied amount from the card balance (and deactivate when fully spent).
    const giftCardCode = (body.giftCardCode || '').toString().toUpperCase().trim();
    const giftCardDiscountAmount = parseFloat(body.giftCardDiscountAmount || '0');
    if (giftCardCode && giftCardDiscountAmount > 0) {
      const card = await prisma.giftCard.findUnique({ where: { code: giftCardCode } });
      if (card && card.active) {
        const newBalance = Math.max(0, card.balance - giftCardDiscountAmount);
        await prisma.giftCard.update({
          where: { id: card.id },
          data: { balance: newBalance, active: newBalance > 0 },
        });
      }
    }

    // Realtime: notify admin/KDS of the new order and the customer's tracker room.
    emitToRoom('admin', 'order:new', newOrder);
    emitToRoom(`order:${newOrder.id}`, 'order:updated', newOrder);

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}
