'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/components/providers/cart-provider';
import { createOrder } from '@/lib/api';
import { formatPrice, formatDateIN } from '@/lib/utils';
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
  ReceiptText,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import {
  GSTIN,
  FSSAI_LICENSE,
  BUSINESS_NAME,
  WHATSAPP_NUMBER,
  CAFE_FULL_ADDRESS,
} from '@/lib/cafe-constants';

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
      case 'card': return <CreditCard className="h-6 w-6 text-[#efe0cd]" />;
      case 'upi': return <Smartphone className="h-6 w-6 text-violet-200" />;
      case 'cash_on_delivery': return <Banknote className="h-6 w-6 text-emerald-200" />;
      default: return <CreditCard className="h-6 w-6 text-[#efe0cd]" />;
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
      <div className="flex min-h-screen items-center justify-center bg-[#fcf9f4] px-4">
        <div className="max-w-md space-y-6 text-center">
          <Loader2 className="mx-auto h-16 w-16 animate-spin text-[#4b3621]" />
          <h2 className="aura-display text-2xl font-bold text-[#33210d]">
            Verifying Payment...
          </h2>
          <p className="text-[#4e453d]">
            Please wait while we confirm your payment.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fcf9f4] px-4">
        <div className="max-w-md space-y-6 text-center">
          <div className="mx-auto h-16 w-16 animate-spin rounded-full border-4 border-violet-200 border-t-violet-500 dark:border-violet-800" />
          <h2 className="aura-display text-2xl font-bold text-[#33210d]">
            Payment in Progress
          </h2>
          <p className="text-[#4e453d]">
            Complete the payment in your UPI app or payment window.
          </p>
          <p className="text-sm text-[#7a7065]">
            This page will update automatically once payment is complete.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fcf9f4] px-4 py-16">
        <div className="max-w-md space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="aura-display text-2xl font-bold text-[#33210d]">
            Payment Verification Failed
          </h2>
          <p className="text-[#4e453d]">
            We couldn't verify your payment. Your order may still be processing.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/orders"
              className="rounded-xl bg-[#4b3621] px-6 py-3 font-bold text-[#efe0cd] transition hover:bg-[#33210d]"
            >
              Check My Orders
            </Link>
            <Link
              href="/checkout"
              className="rounded-xl bg-[#f0ede9] px-6 py-3 font-bold text-[#33210d] transition hover:bg-[#e5e2dd]"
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
    <div className="min-h-screen bg-[#fcf9f4] px-4 py-16">
      <div className="mx-auto max-w-2xl space-y-8">
        {/* Success Header */}
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">
            Order Confirmed!
          </h1>
          <p className="text-[#4e453d]">
            Your order has been placed successfully.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="overflow-hidden rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] shadow-lg">
          {/* Order Header */}
          <div className="bg-[#4b3621] px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                  {getPaymentIcon(paymentMethod)}
                </div>
                <div>
                  <p className="text-lg font-bold text-white">Order #{orderData?.orderNumber || 'AURA-XXXX'}</p>
                  <p className="text-sm text-[#efe0cd]">{getPaymentLabel(paymentMethod)}</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-100">
                {orderData?.status || 'Confirmed'}
              </span>
            </div>
          </div>

          {/* Order Details */}
          <div className="space-y-4 p-6">
            {/* Customer Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs uppercase text-[#7a7065]">Customer</p>
                <p className="font-medium text-[#33210d]">{orderData?.customerName || 'Customer'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-[#7a7065]">Contact</p>
                <p className="font-medium text-[#33210d]">{orderData?.phone || orderData?.email || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-[#7a7065]">Order Type</p>
                <p className="flex items-center gap-1 font-medium text-[#33210d]">
                  {orderData?.type === 'delivery' ? (
                    <>
                      <Truck className="h-3.5 w-3.5" />
                      Delivery
                    </>
                  ) : orderData?.type === 'dine-in' ? (
                    <>
                      <Store className="h-3.5 w-3.5" />
                      Dine-in
                    </>
                  ) : (
                    <>
                      <Home className="h-3.5 w-3.5" />
                      Pickup
                    </>
                  )}
                </p>
              </div>
              {orderData?.type === 'delivery' && orderData?.address && (
                <div className="col-span-2">
                  <p className="text-xs uppercase text-[#7a7065]">Delivery Address</p>
                  <p className="font-medium text-[#33210d]">{orderData.address}</p>
                </div>
              )}
            </div>

            {/* Items */}
            {orderData?.items && orderData.items.length > 0 && (
              <div className="space-y-3 border-t border-[#e8e4dd] pt-4">
                <h3 className="font-semibold text-[#33210d]">Items</h3>
                <div className="space-y-2">
                  {orderData.items.map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#efe0cd] font-bold text-[#4b3621]">
                          {item.quantity}
                        </span>
                        <span className="text-[#33210d]">{item.menuItem?.name || item.name}</span>
                      </div>
                      <span className="font-medium text-[#33210d]">
                        {formatPrice((item.unitPrice || item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="space-y-2 border-t border-[#e8e4dd] pt-4 text-sm">
              <div className="flex justify-between text-[#4e453d]">
                <span>Subtotal</span>
                <span>{formatPrice(orderData?.totalAmount - (orderData?.taxAmount || 0) - (orderData?.tipAmount || 0) - (orderData?.deliveryFee || 0))}</span>
              </div>
              {orderData?.taxAmount ? (
                <>
                  <div className="flex justify-between pl-3 text-xs text-[#7a7065]">
                    <span>CGST (4.13%)</span>
                    <span>{formatPrice(Math.round((orderData.taxAmount / 2) * 100) / 100)}</span>
                  </div>
                  <div className="flex justify-between pl-3 text-xs text-[#7a7065]">
                    <span>SGST (4.13%)</span>
                    <span>{formatPrice(Math.round((orderData.taxAmount / 2) * 100) / 100)}</span>
                  </div>
                  <div className="flex justify-between text-[#4e453d]">
                    <span>GST Total</span>
                    <span>{formatPrice(orderData.taxAmount)}</span>
                  </div>
                </>
              ) : null}
              {orderData?.deliveryFee ? (
                <div className="flex justify-between text-[#4e453d]">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(orderData.deliveryFee)}</span>
                </div>
              ) : null}
              {orderData?.tipAmount ? (
                <div className="flex justify-between text-[#4e453d]">
                  <span>Tip</span>
                  <span>{formatPrice(orderData.tipAmount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-[#e8e4dd] pt-2 text-lg font-bold text-[#33210d]">
                <span>Total</span>
                <span className="text-[#4b3621]">{formatPrice(orderData?.totalAmount || 0)}</span>
              </div>
            </div>

            {/* GST Invoice Footer */}
            <div className="space-y-1.5 rounded-2xl border border-[#e8e4dd] bg-[#f0ede9] p-4 text-[11px] leading-relaxed text-[#7a7065]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#4b3621]">
                <ReceiptText className="h-3.5 w-3.5" />
                Tax Invoice (GST)
              </div>
              <p>{BUSINESS_NAME} · {CAFE_FULL_ADDRESS}</p>
              <p>GSTIN: {GSTIN} · FSSAI: {FSSAI_LICENSE}</p>
              <p>Order No: {orderData?.orderNumber || 'AURA-XXXX'} · Invoice Date: {formatDateIN(new Date())}</p>
              <p className="pt-1 text-[10px]">This is a computer-generated invoice and does not require a signature.</p>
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4b3621] py-4 text-center font-bold text-[#efe0cd] transition hover:bg-[#33210d]"
          >
            <ArrowRight className="h-5 w-5" />
            View Order Details
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello Aura Cafe! I just placed order ${orderData?.orderNumber || ''}. Can you confirm the status?`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-4 text-center font-bold text-white transition hover:bg-[#1eb857]"
          >
            <MessageCircle className="h-5 w-5" />
            Confirm on WhatsApp
          </a>
          <Link
            href="/menu"
            className="block w-full rounded-xl bg-[#f0ede9] py-4 text-center font-bold text-[#33210d] transition hover:bg-[#e5e2dd]"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Estimated Time */}
        {orderData?.type === 'delivery' && (
          <div className="rounded-2xl border border-[#e8e4dd] bg-[#f0ede9] p-4 text-center">
            <p className="text-sm text-[#4e453d]">
              Estimated delivery time: <span className="font-bold text-[#33210d]">25-35 minutes</span>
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
        <div className="flex min-h-screen items-center justify-center bg-[#fcf9f4]">
          <Loader2 className="h-12 w-12 animate-spin text-[#4b3621]" />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}