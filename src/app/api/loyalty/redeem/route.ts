import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// POST /api/loyalty/redeem — validate and redeem points at checkout
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { pointsToRedeem } = await request.json();
    const pts = parseInt(pointsToRedeem);

    if (!pts || pts <= 0) {
      return NextResponse.json({ error: 'Invalid points amount' }, { status: 400 });
    }

    // Calculate current balance
    const all = await prisma.loyaltyPoint.findMany({ where: { userId: session.user.id } });
    const earned = all.filter((p) => p.type === 'earned').reduce((s, p) => s + p.points, 0);
    const redeemed = all.filter((p) => p.type === 'redeemed').reduce((s, p) => s + p.points, 0);
    const balance = earned - redeemed;

    if (pts > balance) {
      return NextResponse.json({ error: 'Insufficient points balance' }, { status: 400 });
    }

    // 100 pts = ₹1 discount
    const discountAmount = Math.floor(pts / 100);

    return NextResponse.json({
      success: true,
      pointsToRedeem: pts,
      discountAmount,
      remainingBalance: balance - pts,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
