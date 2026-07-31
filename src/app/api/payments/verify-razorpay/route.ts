import { NextResponse } from 'next/server';
import { verifyRazorpayPayment } from '@/lib/razorpay';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { auth } from '@/auth';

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
      totalAmount,
      taxAmount,
      tipAmount,
      address,
      notes,
      items,
      paymentMethod,
      loyaltyPointsRedeemed,
      loyaltyDiscountAmount,
      giftCardCode,
      giftCardDiscountAmount,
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

    // Verify signature
    const isValid = verifyRazorpayPayment({
      razorpay_order_id: rzpOrderId,
      razorpay_payment_id: rzpPaymentId,
      razorpay_signature: rzpSignature,
    });

    // Allow dev fallback if test keys used
    const isDevFallback =
      process.env.NODE_ENV !== 'production' &&
      process.env.RAZORPAY_KEY_SECRET?.includes('your_razorpay');

    if (!isValid && !isDevFallback) {
      console.error('Invalid Razorpay signature for order:', rzpOrderId);
      return NextResponse.json(
        { success: false, error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // Create the order in DB
    let newOrder = null;
    const parsedTotal = parseFloat(totalAmount || 0);

    if (items && items.length > 0) {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `AURA-${randomNum}`;

      newOrder = await prisma.order.create({
        data: {
          orderNumber,
          customerName: customerName || 'Valued Customer',
          email: email || '',
          phone: phone || '',
          type: type || 'pickup',
          status: 'preparing',
          totalAmount: parsedTotal,
          taxAmount: parseFloat(taxAmount || 0),
          tipAmount: parseFloat(tipAmount || 0),
          address: address || '',
          notes: notes || '',
          paymentStatus: 'paid',
          paymentMethod: paymentMethod || 'razorpay',
          stripePaymentIntentId: rzpPaymentId,
          userId: session?.user?.id || null,
          items: {
            create: items.map((item: any) => ({
              menuItemId: item.menuItemId || item.id,
              quantity: item.quantity,
              unitPrice: parseFloat(item.price),
              options: JSON.stringify(item.options || {}),
            })),
          },
        },
        include: { items: { include: { menuItem: true } } },
      });

      // Earn loyalty points for logged-in users
      const userId = session?.user?.id;
      if (userId) {
        const pointsEarned = Math.floor(parsedTotal * POINTS_PER_RUPEE);

        await prisma.loyaltyPoint.create({
          data: {
            userId,
            points: pointsEarned,
            type: 'earned',
            description: `Points earned on Order ${orderNumber}`,
            orderId: newOrder.id,
          },
        });

        // Record redeemed points if used at checkout
        if (loyaltyPointsRedeemed && loyaltyPointsRedeemed > 0) {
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

      // Gift card: deduct the applied amount from the card balance (deactivate when fully spent).
      const gcCode = (giftCardCode || '').toString().toUpperCase().trim();
      const gcDiscount = parseFloat(giftCardDiscountAmount || '0');
      if (gcCode && gcDiscount > 0) {
        const card = await prisma.giftCard.findUnique({ where: { code: gcCode } });
        if (card && card.active) {
          const newBalance = Math.max(0, card.balance - gcDiscount);
          await prisma.giftCard.update({
            where: { id: card.id },
            data: { balance: newBalance, active: newBalance > 0 },
          });
        }
      }

      // Send order confirmation email (non-blocking)
      if (email) {
        sendOrderConfirmationEmail({
          orderNumber: newOrder.orderNumber,
          customerName: customerName || 'Valued Customer',
          email,
          totalAmount: parsedTotal,
          paymentMethod: paymentMethod || 'razorpay',
          type: type || 'pickup',
          items: newOrder.items.map((i: any) => ({
            name: i.menuItem?.name || 'Item',
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
        }).catch((err) => console.error('Email error:', err));
      }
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
