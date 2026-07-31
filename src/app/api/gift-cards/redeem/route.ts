import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// POST /api/gift-cards/redeem — validate and apply gift card at checkout
export async function POST(request: Request) {
  try {
    const { code, orderTotal } = await request.json();

    if (!code) return NextResponse.json({ error: 'Gift card code required' }, { status: 400 });

    const card = await prisma.giftCard.findUnique({ where: { code: code.toUpperCase().trim() } });

    if (!card) return NextResponse.json({ error: 'Invalid gift card code' }, { status: 404 });
    if (!card.active) return NextResponse.json({ error: 'This gift card is no longer active' }, { status: 400 });
    if (card.expiresAt && card.expiresAt < new Date()) {
      return NextResponse.json({ error: 'This gift card has expired' }, { status: 400 });
    }
    if (card.balance <= 0) return NextResponse.json({ error: 'This gift card has no remaining balance' }, { status: 400 });

    // Discount is capped at either card balance or order total
    const total = parseFloat(orderTotal) || 0;
    const discountAmount = Math.min(card.balance, total);

    return NextResponse.json({
      valid: true,
      code: card.code,
      balance: card.balance,
      discountAmount,
      remainingBalance: card.balance - discountAmount,
      expiresAt: card.expiresAt,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
