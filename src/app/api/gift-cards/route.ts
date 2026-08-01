import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendGiftCardEmail } from '@/lib/email';
import { verifyRazorpayPayment, fetchRazorpayPayment } from '@/lib/razorpay';
import { MIN_GIFT_CARD_AMOUNT, MAX_GIFT_CARD_AMOUNT } from '@/lib/order-totals';

export const dynamic = 'force-dynamic';

function generateGiftCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'AURA-GIFT-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  code += '-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/**
 * POST /api/gift-cards — purchase a gift card.
 * A gift card is only created after a REAL, verified Razorpay payment for at
 * least the requested amount. paymentId/orderId/signature are required.
 */
export async function POST(request: Request) {
  try {
    const session = await auth();
    const body = await request.json();
    const { amount, recipientEmail, senderName, message, paymentId, orderId, signature } = body;

    const amountNum = parseFloat(amount);
    if (!Number.isFinite(amountNum) || amountNum < MIN_GIFT_CARD_AMOUNT || amountNum > MAX_GIFT_CARD_AMOUNT) {
      return NextResponse.json(
        { error: `Gift card amount must be between ₹${MIN_GIFT_CARD_AMOUNT} and ₹${MAX_GIFT_CARD_AMOUNT}` },
        { status: 400 }
      );
    }

    if (!paymentId || !orderId || !signature) {
      return NextResponse.json(
        { error: 'Gift cards require a verified payment. Please complete payment first.' },
        { status: 402 }
      );
    }

    // 1. Verify the payment signature.
    const isValid = verifyRazorpayPayment({
      razorpay_order_id: String(orderId),
      razorpay_payment_id: String(paymentId),
      razorpay_signature: String(signature),
    });
    if (!isValid) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    // 2. Confirm the payment was actually captured and covers the requested amount.
    let payment;
    try {
      payment = await fetchRazorpayPayment(String(paymentId));
    } catch {
      return NextResponse.json(
        { error: 'Could not confirm payment with the gateway. Please contact support.' },
        { status: 502 }
      );
    }
    const captured = payment?.status === 'captured' || payment?.status === 'authorized';
    if (!captured || Number(payment.amount) < Math.round(amountNum * 100)) {
      return NextResponse.json(
        { error: 'Payment was not completed for the requested amount' },
        { status: 402 }
      );
    }

    // Generate unique code
    let code = generateGiftCode();
    let attempts = 0;
    while (attempts < 5) {
      const existing = await prisma.giftCard.findUnique({ where: { code } });
      if (!existing) break;
      code = generateGiftCode();
      attempts++;
    }

    // Expiry: 1 year from now
    const expiresAt = new Date();
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    const giftCard = await prisma.giftCard.create({
      data: {
        code,
        balance: amountNum,
        initialAmount: amountNum,
        recipientEmail: recipientEmail || null,
        senderName: senderName || 'A friend',
        message: message || null,
        userId: session?.user?.id || null,
        expiresAt,
        active: true,
      },
    });

    // Send email to recipient
    if (recipientEmail) {
      sendGiftCardEmail(
        recipientEmail,
        senderName || 'A friend',
        code,
        amountNum,
        message
      ).catch((err) => console.error('Gift card email error:', err));
    }

    return NextResponse.json({
      success: true,
      giftCard: {
        code: giftCard.code,
        balance: giftCard.balance,
        expiresAt: giftCard.expiresAt,
      },
    });
  } catch (error: any) {
    console.error('Gift card creation error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create gift card' }, { status: 500 });
  }
}

// GET /api/gift-cards?code=AURA-GIFT-... — look up balance
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) return NextResponse.json({ error: 'Code required' }, { status: 400 });

  try {
    const card = await prisma.giftCard.findUnique({ where: { code: code.toUpperCase() } });

    if (!card) return NextResponse.json({ error: 'Gift card not found' }, { status: 404 });
    if (!card.active) return NextResponse.json({ error: 'Gift card is no longer active' }, { status: 400 });
    if (card.expiresAt && card.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Gift card has expired' }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      code: card.code,
      balance: card.balance,
      expiresAt: card.expiresAt,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
