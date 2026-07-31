'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, ArrowLeft, RefreshCw, Clock, Package, Coffee, Truck, Star } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface OrderItem {
  quantity: number;
  unitPrice: number;
  menuItem?: { name: string };
  name?: string;
}

interface OrderData {
  id: string;
  orderNumber: string;
  customerName: string;
  type: string;
  status: string;
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  createdAt?: string;
  items?: OrderItem[];
}

const STEPS = [
  { key: 'pending', title: 'Order Received', desc: 'Sent to Roastery Kitchen', icon: Package },
  { key: 'preparing', title: 'Barista Crafting', desc: 'Espresso extraction & heating', icon: Coffee },
  { key: 'ready', title: 'Ready for Pickup', desc: 'At the counter — come grab it!', icon: Star },
  { key: 'completed', title: 'Completed', desc: 'Enjoy your coffee!', icon: CheckCircle2 },
];

const DELIVERY_STEPS = [
  { key: 'pending', title: 'Order Placed', desc: 'Received by our kitchen', icon: Package },
  { key: 'preparing', title: 'Being Prepared', desc: 'Kitchen is crafting your order', icon: Coffee },
  { key: 'ready', title: 'Out for Delivery', desc: 'On the way to you!', icon: Truck },
  { key: 'completed', title: 'Delivered', desc: 'Enjoy your meal!', icon: CheckCircle2 },
];

const ESTIMATED_TIMES: Record<string, string> = {
  pending: '~15 min',
  preparing: '~10 min',
  ready: 'Now!',
  completed: 'Done ✓',
};

const STATUS_PULSE: Record<string, boolean> = {
  pending: true,
  preparing: true,
  ready: false,
  completed: false,
};

export default function OrderTrackerPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchOrder = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/orders/${id}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
        setLastUpdated(new Date());
      }
    } catch {
      // ignore
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Auto-poll every 15 seconds for live updates
  useEffect(() => {
    if (!order || order.status === 'completed' || order.status === 'delivered') return;
    const interval = setInterval(() => fetchOrder(true), 15000);
    return () => clearInterval(interval);
  }, [order, fetchOrder]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center p-8">
        <Package className="w-16 h-16 text-stone-400" />
        <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">Order not found</h2>
        <p className="text-sm text-stone-500">This order doesn't exist or may have been removed.</p>
        <Link href="/orders" className="text-amber-600 dark:text-amber-400 font-semibold text-sm hover:underline">Back to Orders</Link>
      </div>
    );
  }

  const steps = order.type === 'delivery' ? DELIVERY_STEPS : STEPS;
  const currentStepIndex = steps.findIndex((s) => s.key === order.status);
  const activeStep = currentStepIndex >= 0 ? currentStepIndex : 1;
  const isLive = order.status !== 'completed' && order.status !== 'delivered';

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link href="/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </Link>

        {/* Order Header Card */}
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Live Order Tracker
                </span>
                {isLive && (
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                    LIVE
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">
                {order.orderNumber}
              </h1>
              <p className="text-xs text-stone-500 mt-1">Customer: {order.customerName}</p>
            </div>

            <div className="text-right space-y-1">
              <button
                onClick={() => fetchOrder()}
                className="inline-flex items-center gap-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-xs font-semibold px-4 py-2 rounded-xl transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
              <p className="text-[10px] text-stone-400 mt-1">
                Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>

          {/* Status Banner */}
          <div className={`rounded-2xl px-5 py-4 flex items-center justify-between ${
            order.status === 'completed' || order.status === 'delivered'
              ? 'bg-emerald-500/10 border border-emerald-500/30'
              : order.status === 'ready'
              ? 'bg-blue-500/10 border border-blue-500/30'
              : 'bg-amber-500/10 border border-amber-500/30'
          }`}>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Current Status</p>
              <p className={`font-serif text-lg font-bold capitalize mt-0.5 ${
                order.status === 'completed' || order.status === 'delivered' ? 'text-emerald-600 dark:text-emerald-400' :
                order.status === 'ready' ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'
              }`}>
                {order.status}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">Est. Time</p>
              <p className="font-mono font-bold text-stone-900 dark:text-stone-100 text-base mt-0.5">
                {ESTIMATED_TIMES[order.status] || '—'}
              </p>
            </div>
          </div>

          {/* Progress Timeline */}
          <div className="py-4">
            {/* Progress Bar */}
            <div className="relative">
              <div className="absolute top-5 left-5 right-5 h-1 bg-stone-100 dark:bg-stone-800 rounded-full z-0" />
              <div
                className="absolute top-5 left-5 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full z-0 transition-all duration-700"
                style={{ width: `calc(${(activeStep / (steps.length - 1)) * 100}% - ${activeStep === 0 ? 0 : 0}px)`, right: 'auto' }}
              />
              <div className="relative flex justify-between z-10">
                {steps.map((step, idx) => {
                  const isPassed = idx <= activeStep;
                  const isCurrent = idx === activeStep;
                  const Icon = step.icon;
                  return (
                    <div key={step.key} className="flex flex-col items-center gap-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 ${
                        isPassed
                          ? 'bg-amber-500 text-stone-950 shadow-lg ring-4 ring-amber-500/20'
                          : 'bg-white dark:bg-stone-900 border-2 border-stone-200 dark:border-stone-800 text-stone-400'
                      } ${isCurrent && STATUS_PULSE[step.key] ? 'animate-pulse' : ''}`}>
                        {isPassed ? <Icon className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div className="text-center max-w-20">
                        <p className={`text-[11px] font-bold leading-tight ${isCurrent ? 'text-amber-600 dark:text-amber-400' : isPassed ? 'text-stone-700 dark:text-stone-300' : 'text-stone-400'}`}>
                          {step.title}
                        </p>
                        <p className="text-[10px] text-stone-400 hidden sm:block mt-0.5 leading-tight">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="flex gap-6 text-xs text-stone-500 pt-2">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {order.type?.toUpperCase()}</span>
            {order.paymentMethod && <span className="capitalize">{order.paymentMethod.replace('_', ' ')}</span>}
            {order.paymentStatus && (
              <span className={`capitalize font-semibold ${order.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-amber-500'}`}>
                {order.paymentStatus}
              </span>
            )}
          </div>

          {/* Item Receipt */}
          <div className="pt-6 border-t border-stone-100 dark:border-stone-800 space-y-3">
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Order Items</h3>
            <div className="space-y-2">
              {order.items?.map((item: OrderItem, idx: number) => (
                <div key={idx} className="flex justify-between items-center text-sm py-2 border-b border-stone-100 dark:border-stone-800/60 last:border-0">
                  <span className="text-stone-800 dark:text-stone-200 font-medium">
                    {item.quantity}x {item.menuItem?.name || item.name || 'Artisan Item'}
                  </span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between text-base font-bold text-stone-900 dark:text-stone-100 pt-3">
              <span>Total Paid</span>
              <span className="text-amber-600 dark:text-amber-400">{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
