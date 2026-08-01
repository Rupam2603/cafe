import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/users/me — get current user profile with stats
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [user, orders, loyaltyPoints] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, email: true, image: true, phone: true, role: true, createdAt: true },
      }),
      prisma.order.findMany({
        where: { userId: session.user.id },
        select: {
          id: true,
          totalAmount: true,
          status: true,
          createdAt: true,
          orderNumber: true,
          type: true,
          customerName: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.loyaltyPoint.findMany({
        where: { userId: session.user.id },
      }),
    ]);

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const totalOrders = await prisma.order.count({ where: { userId: session.user.id } });
    const totalSpend = await prisma.order.aggregate({
      // Count all non-cancelled orders (including COD) toward total spend.
      where: { userId: session.user.id, status: { not: 'cancelled' } },
      _sum: { totalAmount: true },
    });

    const earned = loyaltyPoints.filter((p) => p.type === 'earned').reduce((s, p) => s + p.points, 0);
    const redeemed = loyaltyPoints.filter((p) => p.type === 'redeemed').reduce((s, p) => s + p.points, 0);
    const loyaltyBalance = earned - redeemed;

    let tier = 'Bronze';
    if (earned >= 5000) tier = 'Platinum';
    else if (earned >= 2000) tier = 'Gold';
    else if (earned >= 500) tier = 'Silver';

    return NextResponse.json({
      ...user,
      totalOrders,
      totalSpend: totalSpend._sum.totalAmount || 0,
      loyaltyBalance,
      loyaltyTier: tier,
      recentOrders: orders,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH /api/users/me — update name and phone
export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, phone } = body;

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: typeof name === 'string' && name.trim() ? name.trim() : undefined,
        phone: typeof phone === 'string' && phone.trim() ? phone.trim() : undefined,
      },
      select: { id: true, name: true, email: true, image: true, phone: true, role: true },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
