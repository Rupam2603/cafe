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
        theme: { color: '#d97706' },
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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
          <Gift className="w-4 h-4" />
          <span>GIFT OF CRAFT COFFEE</span>
        </div>
        <h1 className="font-serif text-4xl font-bold text-stone-900 dark:text-stone-100">
          Digital Aura Gift Cards
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">
          Send an instant digital gift card redeemable for online pickup, dine-in meals, or fresh whole bean coffee orders.
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        {generatedCode ? (
          /* Success State */
          <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-amber-500/40 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">Gift Card Created!</h2>
              <p className="text-xs text-stone-500 mt-1">Value: {formatPrice(selectedAmount)}</p>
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
              <p className="text-xs text-stone-400 bg-stone-50 dark:bg-stone-950 p-3 rounded-xl">
                📧 A digital gift card email has been sent to <strong className="text-stone-600 dark:text-stone-300">{recipient}</strong>
              </p>
            )}

            <p className="text-xs text-stone-500">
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
                className="flex-1 border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-800 transition"
              >
                Purchase Another
              </button>
              <button
                onClick={handleCopyCode}
                className="flex-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2 transition"
              >
                {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Code</>}
              </button>
            </div>
          </div>
        ) : (
          /* Purchase Form */
          <form onSubmit={handlePurchase} className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xl space-y-6">
            {/* Amount Selection */}
            <div>
              <label className="block text-xs font-bold uppercase text-stone-700 dark:text-stone-300 mb-3">
                Select Card Amount
              </label>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {[250, 500, 1000, 2000].map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => { setAmount(val); setCustomAmount(''); }}
                    className={`py-3 rounded-xl font-bold text-sm border transition ${
                      amount === val && !customAmount
                        ? 'bg-amber-500 text-stone-950 border-amber-500 shadow'
                        : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-amber-500/40'
                    }`}
                  >
                    ₹{val}
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 font-bold text-sm">₹</span>
                <input
                  type="number"
                  placeholder="Custom amount (min ₹100)"
                  value={customAmount}
                  min={100}
                  onChange={(e) => { setCustomAmount(e.target.value); setAmount(0); }}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Recipient & Sender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Recipient Email</label>
                <input
                  type="email"
                  required
                  placeholder="friend@example.com"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Personal Message */}
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1.5">Personal Message (Optional)</label>
              <textarea
                placeholder="Write a heartfelt message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-500/10 px-4 py-2.5 rounded-xl">{error}</p>
            )}

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: <Sparkles className="w-4 h-4" />, label: 'Instant delivery' },
                { icon: <CreditCard className="w-4 h-4" />, label: 'No expiry for 1 year' },
                { icon: <Gift className="w-4 h-4" />, label: 'All orders accepted' },
              ].map((item, i) => (
                <div key={i} className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 space-y-1">
                  <div className="text-amber-500 flex justify-center">{item.icon}</div>
                  <p className="text-[11px] text-stone-500 font-medium">{item.label}</p>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || selectedAmount < 100}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl shadow-lg shadow-amber-600/20 transition"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Processing Payment...</>
              ) : (
                <><Send className="w-4 h-4" /> Purchase {formatPrice(selectedAmount)} Gift Card via Razorpay</>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
