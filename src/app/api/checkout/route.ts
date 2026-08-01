import { NextResponse } from 'next/server';
import { createRazorpayOrder, generateRazorpayCheckoutOptions } from '@/lib/razorpay';
import { auth } from '@/auth';
import { computeOrderTotals, MIN_GIFT_CARD_AMOUNT, MAX_GIFT_CARD_AMOUNT } from '@/lib/order-totals';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const session = await auth();
    const body = await request.json();
    const { items, paymentMethod, customerInfo, orderNumber, orderType, amount } = body;

    if (orderType === 'gift_card') {
      // Gift card purchase: validate the requested amount only; the card is
      // created later in POST /api/gift-cards after payment verification.
      const giftAmount = parseFloat(amount);
      if (
        !Number.isFinite(giftAmount) ||
        giftAmount < MIN_GIFT_CARD_AMOUNT ||
        giftAmount > MAX_GIFT_CARD_AMOUNT
      ) {
        return NextResponse.json(
          { error: `Gift card amount must be between ₹${MIN_GIFT_CARD_AMOUNT} and ₹${MAX_GIFT_CARD_AMOUNT}` },
          { status: 400 }
        );
      }

      const receipt = orderNumber || `AURA-GIFT-${Date.now()}`;
      const giftCardOrder = await createRazorpayOrder({
        amount: Math.round(giftAmount * 100),
        currency: 'INR',
        receipt,
        notes: {
          purpose: 'gift_card',
          customer_name: customerInfo?.name || '',
          customer_email: customerInfo?.email || '',
        },
      });

      return NextResponse.json({
        success: true,
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
        razorpayOrderId: giftCardOrder.id,
        amount: giftCardOrder.amount,
        currency: giftCardOrder.currency,
        receipt,
        paymentMethod: 'razorpay',
      });
    }

    // Order checkout: totals are computed server-side from DB prices.
    // Loyalty points + gift card discounts are validated server-side here too,
    // so the amount charged matches the verified order total.
    const totals = await computeOrderTotals({
      lines: items || [],
      orderType: orderType || 'pickup',
      tipAmount: body.tipAmount,
      userId: session?.user?.id || null,
      loyaltyPointsToRedeem: body.loyaltyPointsToRedeem,
      giftCardCode: body.giftCardCode || null,
    });

    // Handle Cash on Delivery
    if (paymentMethod === 'cash_on_delivery' || paymentMethod === 'cod') {
      return NextResponse.json({
        success: true,
        status: 'cod_pending',
        message: 'Order placed successfully. Pay with cash on delivery/pickup.',
        amount: totals.totalAmount,
        itemCount: items?.length || 0,
        paymentMethod: 'cash_on_delivery',
      });
    }

    // Razorpay Payment (Supports UPI, Card, Netbanking, Wallets via Razorpay SDK)
    const receipt = orderNumber || `AURA-${Date.now()}`;
    const amountInPaise = Math.round(totals.totalAmount * 100);

    const razorpayOrder = await createRazorpayOrder({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        payment_method: paymentMethod || 'razorpay',
        customer_name: customerInfo?.name || '',
        customer_email: customerInfo?.email || '',
        customer_phone: customerInfo?.phone || '',
        order_type: orderType || 'pickup',
      },
    });

    const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;

    if (!key) {
      return NextResponse.json(
        { success: false, error: 'Payment gateway is not configured. Please contact support.' },
        { status: 503 }
      );
    }

    const razorpayOptions = generateRazorpayCheckoutOptions(
      razorpayOrder.id,
      totals.totalAmount,
      customerInfo?.name || 'Valued Customer',
      customerInfo?.email || 'customer@example.com',
      customerInfo?.phone || '9999999999',
      `Aura Artisan Cafe - ${orderType || 'Pickup'} Order`,
      '/checkout/success'
    );

    return NextResponse.json({
      success: true,
      key,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt,
      paymentMethod: paymentMethod || 'razorpay',
      razorpayOptions,
    });
  } catch (error: any) {
    console.error('Checkout API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Payment processing failed' },
      { status: 500 }
    );
  }
}
