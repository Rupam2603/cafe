'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { createOrder } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  CreditCard,
  Smartphone,
  Banknote,
  Truck,
  Store,
  Home,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { clearCart } = useCart();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading');
  const [orderData, setOrderData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('');

  useEffect(() => {
    const verifyPayment = async () => {
      const paymentId = searchParams.get('payment_id');
      const orderId = searchParams.get('order_id');
      const signature = searchParams.get('signature');
      const paymentIntentId = searchParams.get('payment_intent_id');
      const razorpayOrderId = searchParams.get('razorpay_order_id');
      const statusParam = searchParams.get('status');
      
      // Get order data from sessionStorage (stored during checkout)
      const storedOrder = sessionStorage.getItem('aura_pending_order');
      const storedPaymentMethod = sessionStorage.getItem('aura_payment_method');
      
      if (storedPaymentMethod) {
        setPaymentMethod(storedPaymentMethod);
      }

      // Handle different payment flows
      if (paymentId && orderId && signature) {
        // Razorpay payment completed - verify on backend
        try {
          const response = await fetch('/api/payments/verify-razorpay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paymentId, orderId, signature }),
          });
          
          const data = await response.json();
          if (data.success) {
            setStatus('success');
            setOrderData(data.order || (storedOrder ? JSON.parse(storedOrder) : null));
          } else {
            setStatus('failed');
          }
        } catch {
          if (storedOrder) {
            setOrderData(JSON.parse(storedOrder));
            setStatus('success');
          } else {
            setStatus('failed');
          }
        }
      } else if (paymentIntentId) {
        // Stripe payment completed
        try {
          const response = await fetch('/api/payments/verify-stripe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paymentIntentId }),
          });
          
          const data = await response.json();
          if (data.success) {
            setStatus('success');
            setOrderData(data.order);
          } else {
            setStatus('failed');
          }
        } catch {
          setStatus('failed');
        }
      } else if (razorpayOrderId) {
        // Razorpay order created, waiting for payment
        setStatus('pending');
      } else if (statusParam === 'cod') {
        // Cash on delivery - order already created
        if (storedOrder) {
          setOrderData(JSON.parse(storedOrder));
          setStatus('success');
        } else {
          setStatus('failed');
        }
      } else if (storedOrder) {
        // Order was created but payment status unknown
        setOrderData(JSON.parse(storedOrder));
        setStatus('success');
      } else {
        setStatus('failed');
      }
    };

    verifyPayment();
  }, [searchParams]);

  useEffect(() => {
    if (status === 'success') {
      clearCart();
      sessionStorage.removeItem('aura_pending_order');
      sessionStorage.removeItem('aura_payment_method');
    }
  }, [status, clearCart]);

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'card': return <CreditCard className="w-6 h-6 text-amber-500" />;
      case 'upi': return <Smartphone className="w-6 h-6 text-violet-500" />;
      case 'cash_on_delivery': return <Banknote className="w-6 h-6 text-emerald-500" />;
      default: return <CreditCard className="w-6 h-6 text-stone-500" />;
    }
  };

  const getPaymentLabel = (method: string) => {
    switch (method) {
      case 'card': return 'Credit/Debit Card';
      case 'upi': return 'UPI Payment';
      case 'cash_on_delivery': return 'Cash on Delivery';
      default: return 'Online Payment';
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center px-4">
        <div className="text-center space-y-6 max-w-md">
          <Loader2 className="w-16 h-16 text-amber-500 animate-spin mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            Verifying Payment...
          </h2>
          <p className="text-stone-500 dark:text-stone-400">
            Please wait while we confirm your payment.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center px-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-16 h-16 rounded-full border-4 border-violet-200 dark:border-violet-800 border-t-violet-500 animate-spin mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            Payment in Progress
          </h2>
          <p className="text-stone-500 dark:text-stone-400">
            Complete the payment in your UPI app or payment window.
          </p>
          <p className="text-sm text-stone-400">
            This page will update automatically once payment is complete.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center px-4 py-16">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            Payment Verification Failed
          </h2>
          <p className="text-stone-500 dark:text-stone-400">
            We couldn't verify your payment. Your order may still be processing.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/orders"
              className="bg-amber-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-amber-700 transition"
            >
              Check My Orders
            </Link>
            <Link
              href="/checkout"
              className="bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold py-3 px-6 rounded-xl hover:bg-stone-200 dark:hover:bg-stone-700 transition"
            >
              Try Again
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">
            Order Confirmed!
          </h1>
          <p className="text-stone-500 dark:text-stone-400">
            Your order has been placed successfully.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-lg">
          {/* Order Header */}
          <div className="bg-gradient-to-r from-amber-600 to-amber-500 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  {getPaymentIcon(paymentMethod)}
                </div>
                <div>
                  <p className="text-white font-bold text-lg">Order #{orderData?.orderNumber || 'AURA-XXXX'}</p>
                  <p className="text-amber-100 text-sm">{getPaymentLabel(paymentMethod)}</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-100 text-xs font-bold">
                {orderData?.status || 'Confirmed'}
              </span>
            </div>
          </div>

          {/* Order Details */}
          <div className="p-6 space-y-4">
            {/* Customer Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-stone-400 text-xs uppercase">Customer</p>
                <p className="font-medium text-stone-900 dark:text-stone-100">{orderData?.customerName || 'Customer'}</p>
              </div>
              <div>
                <p className="text-stone-400 text-xs uppercase">Contact</p>
                <p className="font-medium text-stone-900 dark:text-stone-100">{orderData?.phone || orderData?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-stone-400 text-xs uppercase">Order Type</p>
                <p className="font-medium text-stone-900 dark:text-stone-100 flex items-center gap-1">
                  {orderData?.type === 'delivery' ? (
                    <>
                      <Truck className="w-3.5 h-3.5" />
                      Delivery
                    </>
                  ) : orderData?.type === 'dine-in' ? (
                    <>
                      <Store className="w-3.5 h-3.5" />
                      Dine-in
                    </>
                  ) : (
                    <>
                      <Home className="w-3.5 h-3.5" />
                      Pickup
                    </>
                  )}
                </p>
              </div>
              {orderData?.type === 'delivery' && orderData?.address && (
                <div className="col-span-2">
                  <p className="text-stone-400 text-xs uppercase">Delivery Address</p>
                  <p className="font-medium text-stone-900 dark:text-stone-100">{orderData.address}</p>
                </div>
              )}
            </div>

            {/* Items */}
            {orderData?.items && orderData.items.length > 0 && (
              <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-3">
                <h3 className="font-semibold text-stone-900 dark:text-stone-100">Items</h3>
                <div className="space-y-2">
                  {orderData.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center">
                          {item.quantity}
                        </span>
                        <span className="text-stone-900 dark:text-stone-100">{item.menuItem?.name || item.name}</span>
                      </div>
                      <span className="font-medium text-stone-900 dark:text-stone-100">
                        {formatPrice((item.unitPrice || item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-stone-600 dark:text-stone-400">
                <span>Subtotal</span>
                <span>{formatPrice(orderData?.totalAmount - (orderData?.taxAmount || 0) - (orderData?.tipAmount || 0) - (orderData?.deliveryFee || 0))}</span>
              </div>
              {orderData?.taxAmount && (
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Tax</span>
                  <span>{formatPrice(orderData.taxAmount)}</span>
                </div>
              )}
              {orderData?.deliveryFee && (
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(orderData.deliveryFee)}</span>
                </div>
              )}
              {orderData?.tipAmount && (
                <div className="flex justify-between text-stone-600 dark:text-stone-400">
                  <span>Tip</span>
                  <span>{formatPrice(orderData.tipAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg text-stone-900 dark:text-stone-100 pt-2 border-t border-stone-200 dark:border-stone-800">
                <span>Total</span>
                <span className="text-amber-600 dark:text-amber-400">{formatPrice(orderData?.totalAmount || 0)}</span>
              </div>
            </div>

            {/* Payment Status */}
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold">Payment {paymentMethod === 'cash_on_delivery' ? 'Pending' : 'Confirmed'}</p>
                  <p className="text-sm">
                    {paymentMethod === 'cash_on_delivery'
                      ? 'Pay with cash when you receive your order.'
                      : 'Your payment has been processed successfully.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link
            href={`/orders/${orderData?.id || orderData?.orderNumber}`}
            className="block w-full bg-amber-600 text-white font-bold py-4 rounded-xl text-center hover:bg-amber-700 transition flex items-center justify-center gap-2"
          >
            <ArrowRight className="w-5 h-5" />
            View Order Details
          </Link>
          <Link
            href="/menu"
            className="block w-full bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold py-4 rounded-xl text-center hover:bg-stone-200 dark:hover:bg-stone-700 transition"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Estimated Time */}
        {orderData?.type === 'delivery' && (
          <div className="text-center p-4 rounded-2xl bg-stone-100 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Estimated delivery time: <span className="font-bold text-stone-900 dark:text-stone-100">25-35 minutes</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center">
          <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}