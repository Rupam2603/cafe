'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Smartphone,
  Banknote,
  QrCode,
  Copy,
  Check,
  AlertCircle,
  CircleDollarSign,
  Landmark,
  Wallet,
  Sparkles,
  ArrowRight,
  Shield,
  Award,
  Loader2,
  Gift,
} from 'lucide-react';
import { useCart } from '@/components/providers/cart-provider';
import { createOrder } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { UpiQrCode, generateUpiUri } from '@/components/checkout/upi-qr';
import { SERVICEABLE_PINCODES } from '@/lib/cafe-constants';

type PaymentMethod = 'razorpay' | 'upi' | 'card' | 'cod';

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, tax, deliveryFee, tipAmount, total, orderType, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [upiCopied, setUpiCopied] = useState(false);
  const [codConfirmed, setCodConfirmed] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // Loyalty points redemption
  const { data: session, status: authStatus } = useSession();
  const [loyaltyBalance, setLoyaltyBalance] = useState<number | null>(null);
  const [loyaltyPointsToRedeem, setLoyaltyPointsToRedeem] = useState('');
  const [loyaltyDiscount, setLoyaltyDiscount] = useState(0);
  const [loyaltyApplying, setLoyaltyApplying] = useState(false);
  const [loyaltyMessage, setLoyaltyMessage] = useState<string | null>(null);

  // Gift card redemption
  const [giftCardCode, setGiftCardCode] = useState('');
  const [appliedGiftCardCode, setAppliedGiftCardCode] = useState<string | null>(null);
  const [giftCardDiscount, setGiftCardDiscount] = useState(0);
  const [giftCardApplying, setGiftCardApplying] = useState(false);
  const [giftCardMessage, setGiftCardMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: 'Eleanor Vance',
    email: 'eleanor@example.com',
    phone: '+91 98765 43210',
    address: '742 MG Road, Indiranagar, Bangalore',
    notes: 'Please double shot on the latte.',
  });

  const UPI_MERCHANT_ID = 'auracafe@razorpay';

  useEffect(() => {
    loadRazorpayScript().then((success) => setScriptLoaded(success));
  }, []);

  // Load the logged-in user's loyalty balance so they can redeem points.
  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    fetch('/api/loyalty')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.balance === 'number') setLoyaltyBalance(d.balance);
      })
      .catch(() => {
        /* non-fatal */
      });
  }, [authStatus]);

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(UPI_MERCHANT_ID);
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2000);
  };

  // Pincode delivery availability check (India)
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<'idle' | 'available' | 'unavailable'>('idle');

  const handleCheckPincode = () => {
    const pin = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      setPincodeStatus('idle');
      return;
    }
    setPincodeStatus(SERVICEABLE_PINCODES.includes(pin) ? 'available' : 'unavailable');
  };

  const loyaltyPointsInput = parseInt(loyaltyPointsToRedeem || '0', 10);
  // Total payable after Aura Points and gift card discounts (never below zero).
  const effectiveTotal = Math.max(0, total - loyaltyDiscount - giftCardDiscount);

  const applyLoyaltyDiscount = async () => {
    const pts = parseInt(loyaltyPointsToRedeem, 10);
    if (!pts || pts <= 0 || !loyaltyBalance) return;
    setLoyaltyApplying(true);
    setLoyaltyMessage(null);
    try {
      const res = await fetch('/api/loyalty/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pointsToRedeem: Math.min(pts, loyaltyBalance) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoyaltyMessage(data.error || 'Redemption failed');
        return;
      }
      let discount = data.discountAmount || 0;
      let usedPoints = Math.min(pts, loyaltyBalance);
      if (discount > total) {
        // Don't let the discount exceed the order total.
        discount = total;
        usedPoints = total * 100;
      }
      setLoyaltyDiscount(discount);
      setLoyaltyPointsToRedeem(String(usedPoints));
      setLoyaltyMessage(`Applied ${formatPrice(discount)} off with ${usedPoints} points.`);
    } catch {
      setLoyaltyMessage('Could not apply points. Please try again.');
    } finally {
      setLoyaltyApplying(false);
    }
  };

  const clearLoyaltyDiscount = () => {
    setLoyaltyDiscount(0);
    setLoyaltyPointsToRedeem('');
    setLoyaltyMessage(null);
  };

  const applyGiftCard = async () => {
    const code = (giftCardCode || '').trim().toUpperCase();
    if (!code) return;
    setGiftCardApplying(true);
    setGiftCardMessage(null);
    try {
      // Gift card applies after the Aura Points discount.
      const orderTotalForCard = Math.max(0, total - loyaltyDiscount);
      const res = await fetch('/api/gift-cards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, orderTotal: orderTotalForCard }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGiftCardMessage(data.error || 'Could not apply gift card.');
        return;
      }
      const discount = Math.min(data.discountAmount || 0, orderTotalForCard);
      setGiftCardDiscount(discount);
      setAppliedGiftCardCode(data.code || code);
      setGiftCardMessage(
        `Applied ${formatPrice(discount)} with ${data.code}. Remaining balance: ${formatPrice(data.remainingBalance)}.`
      );
    } catch {
      setGiftCardMessage('Could not apply gift card. Please try again.');
    } finally {
      setGiftCardApplying(false);
    }
  };

  const clearGiftCard = () => {
    setGiftCardDiscount(0);
    setAppliedGiftCardCode(null);
    setGiftCardCode('');
    setGiftCardMessage(null);
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (paymentMethod === 'cod' && !codConfirmed) return;

    setLoading(true);
    setErrorMessage(null);

    // Cash on Delivery flow
    if (paymentMethod === 'cod') {
      try {
        const data = await createOrder({
          customerName: formData.name,
          email: formData.email,
          phone: formData.phone,
          type: orderType,
          totalAmount: effectiveTotal,
          taxAmount: tax,
          tipAmount,
          address: orderType === 'delivery' ? formData.address : 'Counter Pickup',
          notes: formData.notes,
          paymentMethod: 'cash_on_delivery',
          paymentStatus: 'cash_on_delivery',
          loyaltyPointsRedeemed: loyaltyPointsInput,
          loyaltyDiscountAmount: loyaltyDiscount,
          giftCardCode: appliedGiftCardCode,
          giftCardDiscountAmount: giftCardDiscount,
          items,
        });

        sessionStorage.setItem('aura_pending_order', JSON.stringify(data));
        sessionStorage.setItem('aura_payment_method', 'cash_on_delivery');
        clearCart();
        router.push(`/checkout/success?status=cod&order_id=${data.id || data.orderNumber}`);
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to place cash order. Please try again.');
        setLoading(false);
      }
      return;
    }

    // Razorpay Online Gateway flow (UPI / Card / Razorpay)
    try {
      const isScriptReady = scriptLoaded || (await loadRazorpayScript());
      if (!isScriptReady) {
        setErrorMessage('Failed to load Razorpay Payment Gateway. Please check your internet connection.');
        setLoading(false);
        return;
      }

      // Step 1: Create Razorpay Order via API
      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          total: effectiveTotal,
          items,
          paymentMethod,
          customerInfo: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            notes: formData.notes,
          },
          orderType,
          loyaltyPointsToRedeem: loyaltyPointsInput,
          giftCardCode: appliedGiftCardCode,
        }),
      });

      const checkoutData = await checkoutRes.json();

      if (!checkoutData.success || !checkoutData.razorpayOrderId) {
        setErrorMessage(checkoutData.error || 'Payment gateway failed to initialize. Please try again.');
        setLoading(false);
        return;
      }

      // Step 2: Configure Razorpay Checkout Options
      const options = {
        key: checkoutData.key,
        amount: checkoutData.amount,
        currency: checkoutData.currency || 'INR',
        name: 'Aura Artisan Cafe',
        description: `${orderType.toUpperCase()} Order Payment`,
        image: '/logo.png',
        order_id: checkoutData.razorpayOrderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone.replace(/\D/g, ''),
        },
        notes: {
          customer_name: formData.name,
          order_type: orderType,
        },
        theme: {
          color: '#4b3621',
        },
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            // Step 3: Verify Payment Signature on Backend
            const verifyRes = await fetch('/api/payments/verify-razorpay', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                customerName: formData.name,
                email: formData.email,
                phone: formData.phone,
                type: orderType,
                totalAmount: effectiveTotal,
                taxAmount: tax,
                tipAmount,
                address: orderType === 'delivery' ? formData.address : 'Counter Pickup',
                notes: formData.notes,
                items,
                paymentMethod,
                loyaltyPointsRedeemed: loyaltyPointsInput,
                loyaltyDiscountAmount: loyaltyDiscount,
                giftCardCode: appliedGiftCardCode,
                giftCardDiscountAmount: giftCardDiscount,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              if (verifyData.order) {
                sessionStorage.setItem('aura_pending_order', JSON.stringify(verifyData.order));
              }
              sessionStorage.setItem('aura_payment_method', paymentMethod);
              clearCart();
              router.push(
                `/checkout/success?payment_id=${response.razorpay_payment_id}&order_id=${response.razorpay_order_id}&signature=${response.razorpay_signature}`
              );
            } else {
              setErrorMessage(verifyData.error || 'Payment signature verification failed.');
              setLoading(false);
            }
          } catch (verifyErr: any) {
            console.error('Verification error:', verifyErr);
            setErrorMessage('Could not verify payment signature. Please contact support.');
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);

      razorpayInstance.on('payment.failed', function (resp: any) {
        console.error('Razorpay payment failed:', resp.error);
        setErrorMessage(`Payment Failed: ${resp.error?.description || 'Transaction cancelled or failed.'}`);
        setLoading(false);
      });

      razorpayInstance.open();
    } catch (err: any) {
      console.error('Payment initialization error:', err);
      setErrorMessage(err.message || 'Payment processing encountered an error.');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center space-y-4 px-4 py-16 text-center">
        <h2 className="aura-display text-3xl font-bold text-[#33210d]">Your cart is empty</h2>
        <p className="text-sm text-[#4e453d]">Add some delicious drinks or bakery items before checking out.</p>
        <button
          onClick={() => router.push('/menu')}
          className="rounded-xl bg-[#4b3621] px-6 py-3 text-xs font-bold text-[#efe0cd] shadow-lg shadow-[rgba(75,54,33,0.25)] transition hover:bg-[#33210d]"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcf9f4] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e8e4dd] pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4b3621] text-[#efe0cd] shadow-md">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="aura-display text-3xl font-bold text-[#33210d]">Express Checkout</h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#4e453d]">
                <Shield className="inline h-3.5 w-3.5 text-emerald-500" /> Powered by Razorpay Payment Gateway &bull; 256-bit SSL Encrypted
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#4b3621]/30 bg-[#efe0cd] px-3.5 py-1.5 text-xs font-semibold text-[#4b3621] sm:self-auto">
            <Sparkles className="h-4 w-4" />
            <span>Official Razorpay SDK Integration</span>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 flex items-start gap-3 text-xs text-red-700 dark:text-red-300 animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-sm">Payment Error</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleProcessPayment} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Contact Info */}
            <div className="space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm">
              <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4b3621] text-xs font-bold text-[#efe0cd]">1</span>
                Customer Information
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                  />
                </div>
                {orderType === 'delivery' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Delivery Address</label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                    />
                  </div>
                )}
                {orderType === 'delivery' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">
                      Check Delivery by Pincode
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => {
                          setPincode(e.target.value.replace(/\D/g, ''));
                          setPincodeStatus('idle');
                        }}
                        placeholder="e.g. 712250"
                        className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                      />
                      <button
                        type="button"
                        onClick={handleCheckPincode}
                        className="shrink-0 rounded-xl bg-[#4b3621] px-4 py-2.5 text-xs font-bold text-[#efe0cd] transition hover:bg-[#33210d]"
                      >
                        Check
                      </button>
                    </div>
                    {pincodeStatus === 'available' && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Great! We deliver to pincode {pincode}.
                      </p>
                    )}
                    {pincodeStatus === 'unavailable' && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-500">
                        <AlertCircle className="h-3.5 w-3.5" /> Sorry, we don&rsquo;t currently deliver to {pincode}. Try pickup instead.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Payment Method Selector */}
            <div className="space-y-5 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm">
              <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4b3621] text-xs font-bold text-[#efe0cd]">2</span>
                Payment Options (Razorpay Gateway)
              </h2>

              {/* Method Tabs */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#f0ede9] p-1.5 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'scale-[1.02] bg-[#4b3621] text-[#efe0cd] shadow-md'
                      : 'text-[#4e453d] hover:text-[#33210d]'
                  }`}
                >
                  <CircleDollarSign className="h-5 w-5" />
                  Razorpay All-in-1
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition-all ${
                    paymentMethod === 'upi'
                      ? 'scale-[1.02] bg-[#4b3621] text-[#efe0cd] shadow-md'
                      : 'text-[#4e453d] hover:text-[#33210d]'
                  }`}
                >
                  <Smartphone className="h-5 w-5" />
                  UPI Payment
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition-all ${
                    paymentMethod === 'card'
                      ? 'scale-[1.02] bg-[#4b3621] text-[#efe0cd] shadow-md'
                      : 'text-[#4e453d] hover:text-[#33210d]'
                  }`}
                >
                  <CreditCard className="h-5 w-5" />
                  Card / Netbanking
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-xs font-semibold transition-all ${
                    paymentMethod === 'cod'
                      ? 'scale-[1.02] bg-[#4b3621] text-[#efe0cd] shadow-md'
                      : 'text-[#4e453d] hover:text-[#33210d]'
                  }`}
                >
                  <Banknote className="h-5 w-5" />
                  Cash on Delivery
                </button>
              </div>

              {/* ── Razorpay Gateway General Panel ── */}
              {paymentMethod === 'razorpay' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="space-y-4 rounded-2xl border border-[#4b3621]/30 bg-gradient-to-br from-[#efe0cd]/60 via-[#efe0cd]/30 to-transparent p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4b3621] font-bold text-[#efe0cd]">
                          RZP
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#33210d]">Razorpay Secure Standard Checkout</h3>
                          <p className="text-xs text-[#4e453d]">Select any method in the Razorpay popup: GPay, PhonePe, Paytm, Cards, NetBanking</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] sm:grid-cols-4">
                      <div className="flex items-center gap-2 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-2.5">
                        <Smartphone className="h-4 w-4 text-violet-500" />
                        <span className="font-medium text-[#33210d]">UPI Instant</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-2.5">
                        <CreditCard className="h-4 w-4 text-blue-500" />
                        <span className="font-medium text-[#33210d]">Cards</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-2.5">
                        <Landmark className="h-4 w-4 text-emerald-500" />
                        <span className="font-medium text-[#33210d]">NetBanking</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-[#e8e4dd] bg-[#fcf9f4] p-2.5">
                        <Wallet className="h-4 w-4 text-[#4b3621]" />
                        <span className="font-medium text-[#33210d]">Wallets</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── UPI Specialized Panel ── */}
              {paymentMethod === 'upi' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/40 dark:to-indigo-950/40 border border-violet-200 dark:border-violet-800/50 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="relative shrink-0">
                        <UpiQrCode
                          value={generateUpiUri({
                            vpa: UPI_MERCHANT_ID,
                            name: 'Aura Cafe',
                            amount: effectiveTotal,
                            note: 'Aura Cafe order',
                          })}
                          size={144}
                        />
                        <QrCode className="w-5 h-5 text-violet-500 absolute bottom-2 right-2 rounded-md bg-white p-0.5" />
                      </div>

                      <div className="space-y-2 text-center sm:text-left">
                        <div className="inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
                          Razorpay UPI Gateway
                        </div>
                        <h3 className="text-sm font-bold text-[#33210d]">Scan with Google Pay, PhonePe, Paytm, or BHIM</h3>
                        <p className="text-xs leading-relaxed text-[#4e453d]">
                          Scan the QR with any UPI app, or click &ldquo;Pay with Razorpay UPI&rdquo; below for the secure
                          Razorpay modal with app-redirect options.
                        </p>
                        <div className="flex items-center gap-2 justify-center pt-1 sm:justify-start">
                          <span className="rounded-md border border-[#e8e4dd] bg-[#fcf9f4] px-2 py-1 font-mono text-[10px] text-[#4e453d]">
                            VPA: {UPI_MERCHANT_ID}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyUPI}
                            className="p-1.5 rounded-md bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400"
                          >
                            {upiCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Card / Netbanking Panel ── */}
              {paymentMethod === 'card' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-white border border-stone-800 space-y-4">
                    <div className="flex justify-between items-center text-xs text-stone-400">
                      <span className="font-medium">Credit / Debit Cards &amp; NetBanking</span>
                      <div className="flex gap-2 text-[10px] font-bold text-amber-400">
                        <span>VISA</span>
                        <span>&bull;</span>
                        <span>MASTERCARD</span>
                        <span>&bull;</span>
                        <span>RUPAY</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-stone-900/80 border border-stone-800/80 text-xs text-stone-300 space-y-1">
                      <p className="font-semibold text-amber-400">Razorpay Card Checkout</p>
                      <p className="text-[11px] text-stone-400">
                        Card details are entered directly in Razorpay&apos;s PCI-DSS Compliant Secure Payment window.
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-stone-400 pt-1">
                      <Lock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>100% Secure &bull; PCI-DSS Level 1 Compliant</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Cash on Delivery Panel ── */}
              {paymentMethod === 'cod' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/40 dark:to-green-950/40 border border-emerald-200 dark:border-emerald-800/50 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
                        <Banknote className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                          Pay with Cash on {orderType === 'delivery' ? 'Delivery' : 'Pickup'}
                        </h3>
                        <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                          {orderType === 'delivery'
                            ? 'Pay in cash when your order is delivered to your doorstep. Please keep exact change ready.'
                            : 'Pay in cash when you collect your order from the counter. No advance online payment required.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-emerald-100/50 dark:bg-emerald-900/30 rounded-xl px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span className="font-medium">No online payment required — pay at {orderType === 'delivery' ? 'delivery' : 'the counter'}</span>
                    </div>
                  </div>

                  {/* COD Confirmation Checkbox */}
                  <label className="group flex cursor-pointer items-start gap-3 rounded-2xl border border-[#e8e4dd] bg-[#fcf9f4] p-4">
                    <input
                      type="checkbox"
                      checked={codConfirmed}
                      onChange={(e) => setCodConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#33210d]">
                        I confirm I will pay {formatPrice(effectiveTotal)} in cash on {orderType === 'delivery' ? 'delivery' : 'pickup'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7a7065]">
                        By checking this, you agree to pay the full order amount at the time of {orderType === 'delivery' ? 'delivery' : 'pickup'}.
                      </p>
                    </div>
                  </label>
                </div>
              )}
            </div>

            {/* Step 3: Special Instructions */}
            <div className="space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm">
              <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4b3621] text-xs font-bold text-[#efe0cd]">3</span>
                Special Instructions
              </h2>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Any special requests, extra hot, less sugar, or dietary notes? Let us know..."
                className="w-full resize-none rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
              />
            </div>
          </div>

          {/* Order Summary Side */}
          <div className="sticky top-6 flex h-fit flex-col justify-between space-y-6 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-lg">
            <div className="space-y-4">
              <h2 className="aura-display border-b border-[#e8e4dd] pb-3 text-xl font-bold text-[#33210d]">
                Order Summary
              </h2>

              <div className="max-h-60 space-y-3 overflow-y-auto border-b border-[#e8e4dd] pr-1 pb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#efe0cd] text-[11px] font-bold text-[#4b3621]">
                        {item.quantity}
                      </span>
                      <div>
                        <p className="font-semibold text-[#33210d]">{item.name}</p>
                        {item.options?.size && <p className="text-[10px] text-[#7a7065]">{item.options.size}</p>}
                      </div>
                    </div>
                    <span className="font-semibold text-[#33210d]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs text-[#4e453d]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between pl-3 text-[11px] text-[#7a7065]">
                  <span>CGST (4.13%)</span>
                  <span>{formatPrice(Math.round((tax / 2) * 100) / 100)}</span>
                </div>
                <div className="flex justify-between pl-3 text-[11px] text-[#7a7065]">
                  <span>SGST (4.13%)</span>
                  <span>{formatPrice(Math.round((tax / 2) * 100) / 100)}</span>
                </div>
                <div className="flex justify-between border-t border-[#e8e4dd]/60 pt-1">
                  <span>GST Total</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span>{formatPrice(deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Barista Tip</span>
                  <span>{formatPrice(tipAmount)}</span>
                </div>
                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                    <span>Aura Points Discount</span>
                    <span>-{formatPrice(loyaltyDiscount)}</span>
                  </div>
                )}
                {giftCardDiscount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                    <span>Gift Card Discount</span>
                    <span>-{formatPrice(giftCardDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#e8e4dd] pt-2 text-base font-bold text-[#33210d]">
                  <span>Total Due</span>
                  <span className="text-[#4b3621]">{formatPrice(effectiveTotal)}</span>
                </div>
              </div>

              {/* Aura Points Redemption */}
              {authStatus === 'authenticated' && (
                <div className="space-y-3 rounded-2xl border border-[#4b3621]/25 bg-gradient-to-br from-[#efe0cd]/60 to-transparent p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-[#4b3621]" />
                      <span className="text-xs font-bold text-[#33210d]">Aura Points</span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#4b3621]">
                      Balance: {loyaltyBalance ?? '—'} pts
                    </span>
                  </div>
                  {loyaltyDiscount > 0 ? (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatPrice(loyaltyDiscount)} off applied
                      </span>
                      <button
                        type="button"
                        onClick={clearLoyaltyDiscount}
                        className="text-[11px] text-[#7a7065] underline hover:text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={loyaltyBalance ?? 0}
                        value={loyaltyPointsToRedeem}
                        onChange={(e) => setLoyaltyPointsToRedeem(e.target.value)}
                        placeholder="100 pts = ₹1 off"
                        className="w-full rounded-lg border border-[#d2c4ba] bg-[#fcf9f4] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                      />
                      <button
                        type="button"
                        onClick={applyLoyaltyDiscount}
                        disabled={loyaltyApplying || !loyaltyBalance}
                        className="shrink-0 rounded-lg bg-[#4b3621] px-3 py-2 text-xs font-bold text-[#efe0cd] transition hover:bg-[#33210d] disabled:opacity-50"
                      >
                        {loyaltyApplying ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  )}
                  {loyaltyMessage && <p className="text-[11px] text-[#4e453d]">{loyaltyMessage}</p>}
                </div>
              )}

              {/* Gift Card Redemption */}
              <div className="space-y-3 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/25 p-4">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">Gift Card</span>
                </div>
                {giftCardDiscount > 0 ? (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      {formatPrice(giftCardDiscount)} off applied
                    </span>
                    <button
                      type="button"
                      onClick={clearGiftCard}
                      className="text-[11px] text-stone-400 hover:text-red-500 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={giftCardCode}
                      onChange={(e) => setGiftCardCode(e.target.value)}
                      placeholder="Enter AURA-GIFT-XXXX-XXXX"
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={applyGiftCard}
                      disabled={giftCardApplying || !giftCardCode.trim()}
                      className="shrink-0 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-stone-950 text-xs font-bold"
                    >
                      {giftCardApplying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                )}
                {giftCardMessage && <p className="text-[11px] text-stone-500">{giftCardMessage}</p>}
              </div>

              {/* Selected Payment Badge */}
              <div className="flex items-center justify-between rounded-xl border border-[#e8e4dd] bg-[#f6f3ee] p-3 text-xs">
                <span className="font-medium text-[#7a7065]">Gateway:</span>
                <span className="flex items-center gap-1.5 font-bold text-[#33210d]">
                  {paymentMethod === 'razorpay' && <><CircleDollarSign className="h-3.5 w-3.5 text-[#4b3621]" /> Razorpay Gateway</>}
                  {paymentMethod === 'upi' && <><Smartphone className="h-3.5 w-3.5 text-violet-500" /> Razorpay UPI</>}
                  {paymentMethod === 'card' && <><CreditCard className="h-3.5 w-3.5 text-[#4b3621]" /> Razorpay Cards</>}
                  {paymentMethod === 'cod' && <><Banknote className="h-3.5 w-3.5 text-emerald-500" /> Cash on {orderType === 'delivery' ? 'Delivery' : 'Pickup'}</>}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || (paymentMethod === 'cod' && !codConfirmed)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4b3621] py-4 text-sm font-bold text-[#efe0cd] shadow-xl shadow-[rgba(75,54,33,0.25)] transition hover:bg-[#33210d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Initializing Razorpay...
                </span>
              ) : paymentMethod === 'cod' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Place Order — Pay {formatPrice(effectiveTotal)} Later</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Pay {formatPrice(effectiveTotal)} with Razorpay</span>
                  <ArrowRight className="ml-1 h-4 w-4" />
                </>
              )}
            </button>

            {/* Security Badges */}
            <div className="flex items-center justify-center gap-4 pt-2 text-[10px] text-[#7a7065]">
              <span className="flex items-center gap-1"><Lock className="h-3 w-3" /> SSL Encrypted</span>
              <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Razorpay Verified</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
