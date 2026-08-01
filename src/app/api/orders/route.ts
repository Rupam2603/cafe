import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emitToRoom } from '@/lib/socket';
import { auth } from '@/auth';
import { requireRole } from '@/lib/api-guard';
import { computeOrderTotals, deductGiftCard, recordLoyaltyRedemption } from '@/lib/order-totals';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Order data contains customer PII (name, email, phone) — admin only.
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { menuItem: true } }, table: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(orders, {
      headers: {
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json([], {
      headers: {
        'Cache-Control': 'private, no-store',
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

    // Server-side total computation — client prices are never trusted.
    const totals = await computeOrderTotals({
      lines: body.items || [],
      orderType: body.type || 'pickup',
      tipAmount: body.tipAmount,
      userId: session?.user?.id || null,
      loyaltyPointsToRedeem: loyaltyPointsRedeemed,
      giftCardCode: body.giftCardCode || null,
    });

    const newOrder = await prisma.order.create({
      data: {
        orderNumber,
        customerName: body.customerName,
        email: body.email,
        phone: body.phone,
        type: totals.deliveryFee > 0 ? 'delivery' : body.type || 'pickup',
        status: 'preparing',
        totalAmount: totals.totalAmount,
        taxAmount: totals.taxAmount,
        tipAmount: totals.tipAmount,
        address: body.address || '',
        notes: body.notes || '',
        paymentStatus: body.paymentStatus || 'paid',
        paymentMethod: body.paymentMethod || 'cash_on_delivery',
        userId: session?.user?.id || null,
        items: {
          create: totals.lines.map((line) => ({
            menuItemId: line.menuItemId,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            options: line.options,
          })),
        },
      },
      include: { items: { include: { menuItem: true } } },
    });

    // Loyalty: earn points on the (server-validated) paid amount.
    const userId = session?.user?.id;
    if (userId) {
      const pointsEarned = Math.floor(totals.totalAmount);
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
      if (loyaltyPointsRedeemed > 0 && totals.loyaltyDiscount > 0) {
        await recordLoyaltyRedemption({
          userId,
          points: loyaltyPointsRedeemed,
          description: `Points redeemed on Order ${orderNumber} (₹${totals.loyaltyDiscount} off)`,
        });
      }
    }

    // Gift card: deduct the server-validated amount exactly once.
    if (body.giftCardCode && totals.giftCardDiscount > 0) {
      await deductGiftCard(body.giftCardCode.toString().toUpperCase().trim(), totals.giftCardDiscount);
    }

    // Realtime: notify admin/KDS of the new order and the customer's tracker room.
    emitToRoom('admin', 'order:new', newOrder);
    emitToRoom(`order:${newOrder.id}`, 'order:updated', newOrder);

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create order' }, { status: 500 });
  }
}
