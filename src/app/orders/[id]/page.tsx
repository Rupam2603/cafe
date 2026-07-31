'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, ArrowLeft, RefreshCw, Clock, Package, Coffee, Truck, Star, Bell } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { joinOrderRoom } from '@/lib/socket-client';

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

/** Fire a browser notification the instant an order becomes ready for pickup. */
function notifyReady(order: OrderData) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification(`☕ ${order.orderNumber} is ready!`, {
      body: `Your order is ready for ${order.type}. Come grab it!`,
      icon: '/icon.svg',
    });
  } else if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

export default function OrderTrackerPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [socketConnected, setSocketConnected] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(
    typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
  );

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

  // --- Real-time: join this order's Socket.io room and listen for status changes ---
  useEffect(() => {
    const socket = joinOrderRoom(id);

    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);
    const handleOrderUpdated = (updated: OrderData) => {
      if (!updated || updated.id !== id) return;
      setOrder((prev) => {
        // Fire a browser notification the moment the order becomes ready.
        if (updated.status === 'ready' && prev?.status !== 'ready') notifyReady(updated);
        return updated;
      });
      setLastUpdated(new Date());
    };

    setSocketConnected(socket.connected);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('order:updated', handleOrderUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('order:updated', handleOrderUpdated);
    };
  }, [id]);

  // Polling is only a fallback when the realtime socket is unavailable.
  useEffect(() => {
    if (!order || order.status === 'completed' || order.status === 'delivered') return;
    if (socketConnected) return;
    const interval = setInterval(() => fetchOrder(true), 15000);
    return () => clearInterval(interval);
  }, [order, fetchOrder, socketConnected]);

  const enableNotifications = () => {
    if (!('Notification' in window)) return;
    Notification.requestPermission().then((perm) => setNotifEnabled(perm === 'granted'));
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-[#4b3621]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-8 text-center">
        <Package className="h-16 w-16 text-[#7a7065]" />
        <h2 className="aura-display text-2xl font-bold text-[#33210d]">Order not found</h2>
        <p className="text-sm text-[#4e453d]">This order doesn't exist or may have been removed.</p>
        <Link href="/orders" className="text-sm font-semibold text-[#4b3621] hover:underline">Back to Orders</Link>
      </div>
    );
  }

  const steps = order.type === 'delivery' ? DELIVERY_STEPS : STEPS;
  const currentStepIndex = steps.findIndex((s) => s.key === order.status);
  const activeStep = currentStepIndex >= 0 ? currentStepIndex : 1;
  const isLive = order.status !== 'completed' && order.status !== 'delivered';

  return (
    <div className="min-h-screen bg-[#fcf9f4] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link href="/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4b3621] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Orders</span>
        </Link>

        {/* Order Header Card */}
        <div className="space-y-6 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 shadow-lg">
          <div className="flex flex-col justify-between gap-4 border-b border-[#e8e4dd] pb-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#4b3621]">
                  Live Order Tracker
                </span>
                {isLive && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
                    <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-emerald-500" />
                    LIVE{socketConnected ? ' · socket' : ' · polling'}
                  </span>
                )}
              </div>
              <h1 className="aura-display text-3xl font-bold text-[#33210d]">
                {order.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-[#4e453d]">Customer: {order.customerName}</p>
            </div>

            <div className="space-y-1 text-right">
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={enableNotifications}
                  disabled={notifEnabled}
                  title={notifEnabled ? 'Notifications enabled' : 'Enable order-ready notification'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f0ede9] px-4 py-2 text-xs font-semibold text-[#4b3621] transition hover:bg-[#e5e2dd] disabled:opacity-60"
                >
                  <Bell className={`h-3.5 w-3.5 ${notifEnabled ? 'text-[#4b3621]' : 'text-[#7a7065]'}`} />
                  <span>{notifEnabled ? 'Alerts on' : 'Enable alerts'}</span>
                </button>
                <button
                  onClick={() => fetchOrder()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f0ede9] px-4 py-2 text-xs font-semibold text-[#4b3621] transition hover:bg-[#e5e2dd]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh</span>
                </button>
              </div>
              <p className="mt-1 text-[10px] text-[#7a7065]">
                {socketConnected ? (
                  <span className="inline-flex items-center gap-1 text-emerald-500">
                    <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-emerald-500" />
                    Live via WebSocket
                  </span>
                ) : (
                  <span>Polling · Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </p>
            </div>
          </div>

          {/* Status Banner */}
          <div className={`flex items-center justify-between rounded-2xl px-5 py-4 ${
            order.status === 'completed' || order.status === 'delivered'
              ? 'border border-emerald-500/30 bg-emerald-500/10'
              : order.status === 'ready'
              ? 'border border-blue-500/30 bg-blue-500/10'
              : 'border border-[#4b3621]/30 bg-[#efe0cd]'
          }`}>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#4e453d]">Current Status</p>
              <p className={`aura-display mt-0.5 text-lg font-bold capitalize ${
                order.status === 'completed' || order.status === 'delivered' ? 'text-emerald-600' :
                order.status === 'ready' ? 'text-blue-600' : 'text-[#4b3621]'
              }`}>
                {order.status}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4e453d]">Est. Time</p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#33210d]">
                {ESTIMATED_TIMES[order.status] || '—'}
              </p>
            </div>
          </div>

          {/* Progress Timeline */}
          <div className="py-4">
            {/* Progress Bar */}
            <div className="relative">
              <div className="absolute left-5 right-5 top-5 z-0 h-1 rounded-full bg-[#e5e2dd]" />
              <div
                className="absolute left-5 top-5 z-0 h-1 rounded-full bg-[#4b3621] transition-all duration-700"
                style={{ width: `calc(${(activeStep / (steps.length - 1)) * 100}% - ${activeStep === 0 ? 0 : 0}px)`, right: 'auto' }}
              />
              <div className="relative z-10 flex justify-between">
                {steps.map((step, idx) => {
                  const isPassed = idx <= activeStep;
                  const isCurrent = idx === activeStep;
                  const Icon = step.icon;
                  return (
                    <div key={step.key} className="flex flex-col items-center gap-2">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all duration-500 ${
                        isPassed
                          ? 'bg-[#4b3621] text-[#efe0cd] shadow-lg ring-4 ring-[#4b3621]/20'
                          : 'border-2 border-[#d2c4ba] bg-[#fcf9f4] text-[#7a7065]'
                      } ${isCurrent && STATUS_PULSE[step.key] ? 'animate-pulse' : ''}`}>
                        {isPassed ? <Icon className="h-4 w-4" /> : idx + 1}
                      </div>
                      <div className="max-w-20 text-center">
                        <p className={`text-[11px] font-bold leading-tight ${isCurrent ? 'text-[#4b3621]' : isPassed ? 'text-[#33210d]' : 'text-[#7a7065]'}`}>
                          {step.title}
                        </p>
                        <p className="mt-0.5 hidden text-[10px] leading-tight text-[#7a7065] sm:block">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="flex gap-6 pt-2 text-xs text-[#4e453d]">
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {order.type?.toUpperCase()}</span>
            {order.paymentMethod && <span className="capitalize">{order.paymentMethod.replace('_', ' ')}</span>}
            {order.paymentStatus && (
              <span className={`font-semibold capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-[#4b3621]'}`}>
                {order.paymentStatus}
              </span>
            )}
          </div>

          {/* Item Receipt */}
          <div className="space-y-3 border-t border-[#e8e4dd] pt-6">
            <h3 className="aura-display text-lg font-bold text-[#33210d]">Order Items</h3>
            <div className="space-y-2">
              {order.items?.map((item: OrderItem, idx: number) => (
                <div key={idx} className="flex items-center justify-between border-b border-[#e8e4dd] py-2 text-sm last:border-0">
                  <span className="font-medium text-[#33210d]">
                    {item.quantity}x {item.menuItem?.name || item.name || 'Artisan Item'}
                  </span>
                  <span className="font-bold text-[#4b3621]">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-3 text-base font-bold text-[#33210d]">
              <span>Total Paid</span>
              <span className="text-[#4b3621]">{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
