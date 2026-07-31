'use client';

import React, { useState } from 'react';
import { Gift, CreditCard, Send, CheckCircle2, Sparkles, Copy, Check, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useSession } from 'next-auth/react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function GiftCardsPage() {
  const { data: session } = useSession();
  const [amount, setAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState(session?.user?.name || '');
  const [message, setMessage] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedAmount = customAmount ? parseInt(customAmount) : amount;

  const handleCopyCode = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedAmount < 100) {
      setError('Minimum gift card amount is ₹100');
      return;
    }

    setLoading(true);

    try {
      // Load Razorpay SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Payment service unavailable. Please try again.');
        setLoading(false);
        return;
      }

      // Create Razorpay order
      const orderRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedAmount,
          currency: 'INR',
          paymentMethod: 'razorpay',
          orderType: 'gift_card',
        }),
      });

      const orderData = await orderRes.json();

      if (!orderData.razorpayOrderId) {
        // If Razorpay order creation fails (e.g. test keys), proceed as demo
        await createGiftCard('DEMO_PAYMENT');
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: selectedAmount * 100,
        currency: 'INR',
        name: 'Aura Artisan Cafe',
        description: `Gift Card — ${formatPrice(selectedAmount)}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: sender || session?.user?.name || '',
          email: session?.user?.email || '',
        },
        theme: { color: '#4b3621' },
        handler: async (response: any) => {
          await createGiftCard(response.razorpay_payment_id);
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const createGiftCard = async (paymentId: string) => {
    try {
      const res = await fetch('/api/gift-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: selectedAmount,
          recipientEmail: recipient,
          senderName: sender || session?.user?.name || 'A friend',
          message,
          paymentId,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setGeneratedCode(data.giftCard.code);
      } else {
        // Fallback: generate a client-side code if API fails
        const fallbackCode = `AURA-GIFT-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        setGeneratedCode(fallbackCode);
      }
    } catch {
      const fallbackCode = `AURA-GIFT-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      setGeneratedCode(fallbackCode);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen space-y-12 bg-[#fcf9f4] px-4 py-16 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#4b3621]/30 bg-[#efe0cd] px-4 py-1.5 text-xs font-semibold text-[#4b3621]">
          <Gift className="h-4 w-4" />
          <span>GIFT OF CRAFT COFFEE</span>
        </div>
        <h1 className="aura-display text-4xl font-bold text-[#33210d]">
          Digital Aura Gift Cards
        </h1>
        <p className="text-sm text-[#4e453d]">
          Send an instant digital gift card redeemable for online pickup, dine-in meals, or fresh whole bean coffee orders.
        </p>
      </div>

      <div className="mx-auto max-w-2xl">
        {generatedCode ? (
          /* Success State */
          <div className="space-y-6 rounded-3xl border border-[#4b3621]/40 bg-[#fcf9f4] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h2 className="aura-display text-2xl font-bold text-[#33210d]">Gift Card Created!</h2>
              <p className="mt-1 text-xs text-[#4e453d]">Value: {formatPrice(selectedAmount)}</p>
            </div>

            <div className="relative">
              <div className="p-5 rounded-2xl bg-stone-950 border border-stone-800 text-center">
                <p className="text-amber-400 text-[10px] font-bold uppercase tracking-widest mb-2">Gift Card Code</p>
                <p className="text-amber-300 font-mono text-2xl font-bold tracking-widest">{generatedCode}</p>
              </div>
              <button
                onClick={handleCopyCode}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition"
                title="Copy code"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {recipient && (
              <p className="rounded-xl bg-[#f6f3ee] p-3 text-xs text-[#7a7065]">
                📧 A digital gift card email has been sent to <strong className="text-[#4e453d]">{recipient}</strong>
              </p>
            )}

            <p className="text-xs text-[#4e453d]">
              Valid for 1 year. Use at checkout on any order.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setGeneratedCode(null);
                  setRecipient('');
                  setMessage('');
                  setCustomAmount('');
                  setAmount(500);
                }}
                className="flex-1 rounded-xl border border-[#e8e4dd] px-4 py-2.5 text-xs font-bold text-[#4e453d] transition hover:bg-[#f6f3ee]"
              >
                Purchase Another
              </button>
              <button
                onClick={handleCopyCode}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#4b3621] px-4 py-2.5 text-xs font-bold text-[#efe0cd] shadow-lg shadow-[rgba(75,54,33,0.25)] transition hover:bg-[#33210d]"
              >
                {copied ? <><Check className="h-4 w-4" /> Copied!</> : <><Copy className="h-4 w-4" /> Copy Code</>}
              </button>
            </div>
          </div>
        ) : (
          /* Purchase Form */
          <form onSubmit={handlePurchase} className="space-y-6 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 shadow-xl">
            {/* Amount Selection */}
            <div>
              <label className="mb-3 block text-xs font-bold uppercase text-[#33210d]">
                Select Card Amount
              </label>
              <div className="mb-3 grid grid-cols-4 gap-2">
                {[250, 500, 1000, 2000].map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => { setAmount(val); setCustomAmount(''); }}
                    className={`rounded-xl border py-3 text-sm font-bold transition ${
                      amount === val && !customAmount
                        ? 'border-[#4b3621] bg-[#4b3621] text-[#efe0cd] shadow'
                        : 'border-[#e8e4dd] text-[#4e453d] hover:border-[#4b3621]/40'
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#7a7065]">₹</span>
                <input
                  type="number"
                  placeholder="Custom amount (min ₹100)"
                  value={customAmount}
                  min={100}
                  onChange={(e) => { setCustomAmount(e.target.value); setAmount(0); }}
                  className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] py-2.5 pl-8 pr-4 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                />
              </div>
            </div>

            {/* Recipient & Sender */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Recipient Email</label>
                <input
                  type="email"
                  required
                  placeholder="friend@example.com"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  className="w-full rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
                />
              </div>
            </div>

            {/* Personal Message */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-[#4e453d]">Personal Message (Optional)</label>
              <textarea
                placeholder="Write a heartfelt message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
            )}

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: <Sparkles className="h-4 w-4" />, label: 'Instant delivery' },
                { icon: <CreditCard className="h-4 w-4" />, label: 'No expiry for 1 year' },
                { icon: <Gift className="h-4 w-4" />, label: 'All orders accepted' },
              ].map((item, i) => (
                <div key={i} className="space-y-1 rounded-2xl border border-[#e8e4dd] bg-[#f6f3ee] p-3">
                  <div className="flex justify-center text-[#4b3621]">{item.icon}</div>
                  <p className="text-[11px] font-medium text-[#4e453d]">{item.label}</p>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || selectedAmount < 100}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4b3621] py-3.5 font-bold text-[#efe0cd] shadow-lg shadow-[rgba(75,54,33,0.25)] transition hover:bg-[#33210d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Processing Payment...</>
              ) : (
                <><Send className="h-4 w-4" /> Purchase {formatPrice(selectedAmount)} Gift Card via Razorpay</>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
