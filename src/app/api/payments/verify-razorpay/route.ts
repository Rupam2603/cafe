import { NextResponse } from 'next/server';
import { verifyRazorpayPayment, fetchRazorpayPayment } from '@/lib/razorpay';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { auth } from '@/auth';
import { computeOrderTotals, deductGiftCard, recordLoyaltyRedemption } from '@/lib/order-totals';

export const dynamic = 'force-dynamic';

const POINTS_PER_RUPEE = 1;

export async function POST(request: Request) {
  try {
    const session = await auth();
    const body = await request.json();
    const {
      paymentId,
      orderId,
      signature,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      customerName,
      email,
      phone,
      type,
      address,
      notes,
      items,
      paymentMethod,
      loyaltyPointsRedeemed,
      giftCardCode,
    } = body;

    const rzpPaymentId = paymentId || razorpay_payment_id;
    const rzpOrderId = orderId || razorpay_order_id;
    const rzpSignature = signature || razorpay_signature;

    if (!rzpPaymentId || !rzpOrderId || !rzpSignature) {
      return NextResponse.json(
        { success: false, error: 'Missing Razorpay verification parameters' },
        { status: 400 }
      );
    }

    // Verify signature — always strict, no dev fallback in production paths.
    const isValid = verifyRazorpayPayment({
      razorpay_order_id: rzpOrderId,
      razorpay_payment_id: rzpPaymentId,
      razorpay_signature: rzpSignature,
    });

    if (!isValid) {
      console.error('Invalid Razorpay signature for order:', rzpOrderId);
      return NextResponse.json(
        { success: false, error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    // Server-side totals — client-supplied amounts are ignored.
    const totals = await computeOrderTotals({
      lines: items,
      orderType: type || 'pickup',
      tipAmount: body.tipAmount,
      userId: session?.user?.id || null,
      loyaltyPointsToRedeem: parseInt(loyaltyPointsRedeemed || '0', 10),
      giftCardCode: giftCardCode || null,
    });

    // Confirm the captured payment covers the verified total.
    let payment;
    try {
      payment = await fetchRazorpayPayment(rzpPaymentId);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Could not confirm payment with the gateway. Please contact support.' },
        { status: 502 }
      );
    }
    const captured = payment?.status === 'captured' || payment?.status === 'authorized';
    if (!captured || Number(payment.amount) < totals.totalAmount * 100) {
      return NextResponse.json(
        {
          success: false,
          error: 'Payment amount does not match the order total. Please contact support.',
        },
        { status: 402 }
      );
    }

    // Create the order in DB with server-validated numbers.
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AURA-${randomNum}`;

    const newOrder = await prisma.order.create({
      data: {
        orderNumber,
        customerName: customerName || 'Valued Customer',
        email: email || '',
        phone: phone || '',
        type: totals.deliveryFee > 0 ? 'delivery' : type || 'pickup',
        status: 'preparing',
        totalAmount: totals.totalAmount,
        taxAmount: totals.taxAmount,
        tipAmount: totals.tipAmount,
        address: address || '',
        notes: notes || '',
        paymentStatus: 'paid',
        paymentMethod: paymentMethod || 'razorpay',
        stripePaymentIntentId: rzpPaymentId,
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

    // Earn loyalty points for logged-in users (based on the verified total).
    const userId = session?.user?.id;
    if (userId) {
      const pointsEarned = Math.floor(totals.totalAmount * POINTS_PER_RUPEE);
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

      // Record redeemed points if used at checkout.
      const pts = parseInt(loyaltyPointsRedeemed || '0', 10);
      if (pts > 0 && totals.loyaltyDiscount > 0) {
        await recordLoyaltyRedemption({
          userId,
          points: pts,
          description: `Points redeemed on Order ${orderNumber} (₹${totals.loyaltyDiscount} off)`,
        });
      }
    }

    // Gift card: deduct the server-validated amount exactly once.
    if (giftCardCode && totals.giftCardDiscount > 0) {
      await deductGiftCard(giftCardCode.toString().toUpperCase().trim(), totals.giftCardDiscount);
    }

    // Send order confirmation email (non-blocking)
    if (email) {
      sendOrderConfirmationEmail({
        orderNumber: newOrder.orderNumber,
        customerName: customerName || 'Valued Customer',
        email,
        totalAmount: totals.totalAmount,
        paymentMethod: paymentMethod || 'razorpay',
        type: type || 'pickup',
        items: newOrder.items.map((i: any) => ({
          name: i.menuItem?.name || 'Item',
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      }).catch((err) => console.error('Email error:', err));
    }

    return NextResponse.json({
      success: true,
      message: 'Razorpay payment verified successfully',
      order: newOrder,
      razorpay_payment_id: rzpPaymentId,
      razorpay_order_id: rzpOrderId,
    });
  } catch (error: any) {
    console.error('Razorpay verification error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Payment verification failed' },
      { status: 500 }
    );
  }
}
