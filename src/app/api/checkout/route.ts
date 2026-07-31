import { NextResponse } from 'next/server';
import { createRazorpayOrder, generateRazorpayCheckoutOptions } from '@/lib/razorpay';
import { createOrderUPIPaymentDetails, generateUPIPaymentUrl } from '@/lib/upi';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { total, amount, items, paymentMethod, customerInfo, orderNumber, orderType } = body;
    const finalTotal = total || amount;

    // Handle Cash on Delivery
    if (paymentMethod === 'cash_on_delivery' || paymentMethod === 'cod') {
      return NextResponse.json({
        success: true,
        status: 'cod_pending',
        message: 'Order placed successfully. Pay with cash on delivery/pickup.',
        amount: finalTotal,
        itemCount: items?.length || 0,
        paymentMethod: 'cash_on_delivery',
      });
    }

    // Razorpay Payment (Supports UPI, Card, Netbanking, Wallets via Razorpay SDK)
    const receipt = orderNumber || `AURA-${Date.now()}`;
    const amountInPaise = Math.round(finalTotal * 100);

    try {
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

      const key =
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        process.env.RAZORPAY_KEY_ID ||
        'rzp_test_dummy';

      const razorpayOptions = generateRazorpayCheckoutOptions(
        razorpayOrder.id,
        finalTotal,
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
    } catch (razorpayError: any) {
      console.error('Razorpay order creation failed:', razorpayError);
      return NextResponse.json(
        {
          success: false,
          error: razorpayError?.message || 'Failed to initialize Razorpay payment',
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Checkout API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Payment processing failed' },
      { status: 500 }
    );
  }
}
