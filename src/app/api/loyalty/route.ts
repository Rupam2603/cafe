import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { requireRole } from '@/lib/api-guard';

export const dynamic = 'force-dynamic';

const POINTS_PER_RUPEE = 1; // 1 point per ₹1 spent
const TIER_THRESHOLDS = {
  Bronze: 0,
  Silver: 500,
  Gold: 2000,
  Platinum: 5000,
};

function getTier(totalPoints: number): string {
  if (totalPoints >= TIER_THRESHOLDS.Platinum) return 'Platinum';
  if (totalPoints >= TIER_THRESHOLDS.Gold) return 'Gold';
  if (totalPoints >= TIER_THRESHOLDS.Silver) return 'Silver';
  return 'Bronze';
}

function getNextTierPoints(totalPoints: number): { nextTier: string; pointsNeeded: number } | null {
  if (totalPoints < TIER_THRESHOLDS.Silver) return { nextTier: 'Silver', pointsNeeded: TIER_THRESHOLDS.Silver - totalPoints };
  if (totalPoints < TIER_THRESHOLDS.Gold) return { nextTier: 'Gold', pointsNeeded: TIER_THRESHOLDS.Gold - totalPoints };
  if (totalPoints < TIER_THRESHOLDS.Platinum) return { nextTier: 'Platinum', pointsNeeded: TIER_THRESHOLDS.Platinum - totalPoints };
  return null;
}

// GET /api/loyalty — fetch user's loyalty balance
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const points = await prisma.loyaltyPoint.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    const earned = points.filter((p) => p.type === 'earned').reduce((sum, p) => sum + p.points, 0);
    const redeemed = points.filter((p) => p.type === 'redeemed').reduce((sum, p) => sum + p.points, 0);
    const balance = earned - redeemed;
    const tier = getTier(earned);
    const nextTier = getNextTierPoints(earned);

    return NextResponse.json({
      balance,
      earned,
      redeemed,
      tier,
      nextTier,
      history: points,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/loyalty — earn or redeem points (admin adjustments only).
// Customers never adjust their own balances; points are earned automatically
// on orders and redeemed through the checkout flow.
export async function POST(request: Request) {
  const authz = await requireRole(['admin']);
  if (!authz.ok) return authz.response;

  try {
    const body = await request.json();
    const { userId, orderId, type, points, description } = body;

    if (!userId || !type || !points || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (!['earned', 'redeemed', 'expired'].includes(type)) {
      return NextResponse.json({ error: 'Invalid point type' }, { status: 400 });
    }
    const pts = parseInt(points);
    if (!Number.isFinite(pts) || pts <= 0) {
      return NextResponse.json({ error: 'Invalid points amount' }, { status: 400 });
    }

    const loyaltyPoint = await prisma.loyaltyPoint.create({
      data: {
        userId,
        points: pts,
        type,
        description,
        orderId: orderId || null,
      },
    });

    return NextResponse.json({ success: true, loyaltyPoint });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
