import Razorpay from 'razorpay';
import crypto from 'crypto';

/**
 * Razorpay credentials are required. If they are missing the SDK is created
 * with empty values and every operation throws a clear error — we never
 * silently fall back to dummy keys in production.
 */
function getCredentials(): { keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  return { keyId, keySecret };
}

const creds = getCredentials();

export const razorpay = new Razorpay({
  key_id: creds.keyId,
  key_secret: creds.keySecret,
});

export interface RazorpayOrderOptions {
  amount: number; // in paise
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
  partial_payment?: boolean;
  first_payment_min_amount?: number;
}

export interface RazorpayPaymentVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/**
 * Create a Razorpay order for UPI/Card/Netbanking payments
 */
export async function createRazorpayOrder(options: RazorpayOrderOptions) {
  try {
    if (!creds.keyId || !creds.keySecret) {
      throw new Error('Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
    }
    const order = await razorpay.orders.create({
      amount: options.amount,
      currency: options.currency.toUpperCase(),
      receipt: options.receipt,
      notes: options.notes,
      partial_payment: options.partial_payment || false,
      first_payment_min_amount: options.first_payment_min_amount,
    });
    return order;
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    throw error;
  }
}

/**
 * Verify Razorpay payment signature
 */
export function verifyRazorpayPayment(verification: RazorpayPaymentVerification): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${verification.razorpay_order_id}|${verification.razorpay_payment_id}`)
    .digest('hex');
  
  return generatedSignature === verification.razorpay_signature;
}

/**
 * Fetch payment details from Razorpay
 */
export async function fetchRazorpayPayment(paymentId: string) {
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Razorpay payment fetch failed:', error);
    throw error;
  }
}

/**
 * Create a refund in Razorpay
 */
export async function createRazorpayRefund(paymentId: string, amount?: number) {
  try {
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount ? amount * 100 : undefined, // Convert to paise
    });
    return refund;
  } catch (error) {
    console.error('Razorpay refund failed:', error);
    throw error;
  }
}

/**
 * Get all payment methods supported by Razorpay
 */
export function getSupportedPaymentMethods() {
  return {
    upi: {
      name: 'UPI',
      description: 'Pay via Google Pay, PhonePe, Paytm, BHIM, etc.',
      icon: '📱',
    },
    card: {
      name: 'Credit/Debit Card',
      description: 'Visa, Mastercard, RuPay, Amex',
      icon: '💳',
    },
    netbanking: {
      name: 'Net Banking',
      description: '50+ banks supported',
      icon: '🏦',
    },
    wallet: {
      name: 'Wallets',
      description: 'Paytm, Mobikwik, Freecharge, etc.',
      icon: '👛',
    },
    emi: {
      name: 'EMI',
      description: 'Cardless EMI, Credit Card EMI',
      icon: '💰',
    },
  };
}

/**
 * Generate Razorpay checkout options for frontend
 */
export function generateRazorpayCheckoutOptions(
  orderId: string,
  amount: number,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  orderDescription: string,
  callbackUrl: string
) {
  return {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    amount: amount * 100, // Convert to paise
    currency: 'INR',
    name: 'Aura Artisan Cafe',
    description: orderDescription,
    image: '/logo.png', // Your logo
    order_id: orderId,
    handler: (response: RazorpayPaymentVerification) => {
      // Handle successful payment
      window.location.href = `${callbackUrl}?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}&signature=${response.razorpay_signature}`;
    },
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: customerPhone.replace(/\D/g, ''), // Remove non-digits
    },
    notes: {
      customer_name: customerName,
      customer_email: customerEmail,
    },
    theme: {
      color: '#D97706', // Amber color matching brand
    },
    modal: {
      ondismiss: () => {
        console.log('Payment modal dismissed');
      },
    },
    retry: {
      enabled: true,
      max_count: 3,
    },
    timeout: 300, // 5 minutes
    remember_customer: true,
  };
}