'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChefHat,
  CupSoda,
  UtensilsCrossed,
  Cake,
  Clock,
  Truck,
  ShoppingBag,
  RefreshCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Play,
  Check,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { joinAdminRoom } from '@/lib/socket-client';

interface MenuItem {
  name: string;
  category: string;
}

interface OrderItem {
  quantity: number;
  unitPrice: number;
  menuItem?: MenuItem;
  options?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  type: string;
  status: string;
  totalAmount: number;
  notes?: string;
  tableId?: string | null;
  table?: { number: number; name?: string | null } | null;
  createdAt: string;
  items: OrderItem[];
}

const ACTIVE_STATUSES = new Set(['pending', 'preparing', 'ready']);
const NEXT_STATUS: Record<string, { to: string; label: string; Icon: typeof Play }> = {
  pending: { to: 'preparing', label: 'Start Preparing', Icon: Play },
  preparing: { to: 'ready', label: 'Mark Ready', Icon: Check },
  ready: { to: 'completed', label: 'Complete Order', Icon: Check },
};

const BEVERAGE_CATEGORIES = new Set(['coffee', 'tea', 'beverages', 'juice', 'smoothie', 'shake']);
const DESSERT_CATEGORIES = new Set(['desserts', 'bakery', 'pastry', 'cakes']);

function groupItems(items: OrderItem[]) {
  const groups: { label: string; Icon: typeof CupSoda; items: OrderItem[] }[] = [];
  const bevs = items.filter((i) => BEVERAGE_CATEGORIES.has(i.menuItem?.category || ''));
  const desserts = items.filter((i) => DESSERT_CATEGORIES.has(i.menuItem?.category || ''));
  const food = items.filter(
    (i) => !BEVERAGE_CATEGORIES.has(i.menuItem?.category || '') && !DESSERT_CATEGORIES.has(i.menuItem?.category || '')
  );
  if (bevs.length) groups.push({ label: 'Beverages', Icon: CupSoda, items: bevs });
  if (food.length) groups.push({ label: 'Food', Icon: UtensilsCrossed, items: food });
  if (desserts.length) groups.push({ label: 'Desserts', Icon: Cake, items: desserts });
  return groups;
}

function parseOptions(options?: string): string {
  if (!options) return '';
  try {
    const o = JSON.parse(options);
    const parts: string[] = [];
    if (o.size) parts.push(o.size);
    if (o.milk) parts.push(o.milk);
    if (Array.isArray(o.extras)) parts.push(o.extras.join(', '));
    return parts.join(' · ');
  } catch {
    return '';
  }
}

export default function KitchenDisplayPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [socketConnected, setSocketConnected] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [updating, setUpdating] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setOrders((prev) => {
            const prevIds = new Set(prev.map((o) => o.id));
            const newIds = new Set(data.map((o: Order) => o.id));
            // Sound alert only for brand-new order ids that just appeared.
            const fresh = data.filter((o: Order) => ACTIVE_STATUSES.has(o.status) && !prevIds.has(o.id));
            if (fresh.length) playChime();
            return data as Order[];
          });
        }
      }
    } catch {
      // keep current
    } finally {
      setLoading(false);
    }
  };

  // Play a pleasant two-tone chime using the Web Audio API (no asset needed).
  const playChime = () => {
    if (!soundOn) return;
    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') void ctx.resume();
      const nowT = ctx.currentTime;
      [880, 1174.66, 1567.98].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = nowT + i * 0.16;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.32);
      });
    } catch {
      // audio blocked — ignore
    }
  };

  useEffect(() => {
    fetchOrders();
    // Keep urgency clocks fresh.
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(clock);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Realtime: join the admin room so new/updated orders appear instantly (<2s).
  useEffect(() => {
    const socket = joinAdminRoom();
    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);
    const handleNew = (order: Order) => {
      if (!order?.id) return;
      setOrders((prev) => {
        if (prev.some((o) => o.id === order.id)) return prev;
        playChime();
        return [order, ...prev];
      });
    };
    const handleUpdated = (order: Order) => {
      if (!order?.id) return;
      setOrders((prev) =>
        prev.some((o) => o.id === order.id)
          ? prev.map((o) => (o.id === order.id ? { ...o, ...order } : o))
          : [order, ...prev]
      );
    };

    setSocketConnected(socket.connected);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('order:new', handleNew);
    socket.on('order:updated', handleUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('order:new', handleNew);
      socket.off('order:updated', handleUpdated);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers captured once for socket binding
  }, []);

  // Polling fallback when the socket is unavailable.
  useEffect(() => {
    if (socketConnected) return;
    const interval = setInterval(() => fetchOrders(true), 20000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchOrders is a stable ref
  }, [socketConnected]);

  // Fullscreen toggle for a true kitchen-display monitor.
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // fullscreen not supported / blocked — ignore
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const advanceStatus = async (order: Order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setUpdating(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next.to }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) =>
          updated.status === 'completed' || updated.status === 'delivered' || updated.status === 'cancelled'
            ? prev.filter((o) => o.id !== order.id) // auto-remove completed cards
            : prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o))
        );
      }
    } catch {
      // ignore
    } finally {
      setUpdating(null);
    }
  };

  // Only active (kitchen-relevant) orders.
  const activeOrders = useMemo(
    () =>
      orders
        .filter((o) => ACTIVE_STATUSES.has(o.status))
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [orders]
  );

  return (
    <div className="space-y-4">
      {/* KDS Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d] flex items-center gap-2">
            <ChefHat className="w-7 h-7 text-[#4b3621]" />
            Kitchen Display
          </h1>
          <p className="text-xs text-[#4e453d] mt-1">
            {activeOrders.length} active order{activeOrders.length !== 1 ? 's' : ''} ·{' '}
            {socketConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                Live updates
              </span>
            ) : (
              'Auto-refreshes every 20s'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundOn((s) => !s)}
            title={soundOn ? 'Mute new-order alert' : 'Enable new-order alert'}
            className={`p-2 rounded-xl border transition ${
              soundOn ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600' : 'bg-[#f6f3ee] border-[#e8e4dd] text-[#7a7065]'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleFullscreen}
            title="Toggle fullscreen (kitchen monitor)"
            className="p-2 rounded-xl bg-[#f6f3ee] border border-[#e8e4dd] hover:bg-[#e5e2dd] text-[#4b3621] transition"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
          <button
            onClick={() => fetchOrders()}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#f6f3ee] border border-[#e8e4dd] hover:bg-[#e5e2dd] text-xs px-3.5 py-2 rounded-xl text-[#4b3621] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4b3621] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4e453d]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#efe0cd] border border-[#4b3621]/50" /> Pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-blue-500/30 border border-blue-600/60" /> Preparing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-500/30 border border-emerald-600/60" /> Ready
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-500/40 border border-red-600" /> Over 10 min (urgent)
        </span>
      </div>

      {loading && orders.length === 0 && (
        <div className="flex justify-center py-24">
          <RefreshCw className="w-8 h-8 text-[#4b3621] animate-spin" />
        </div>
      )}

      {!loading && activeOrders.length === 0 && (
        <div className="text-center py-24 space-y-3">
          <ChefHat className="w-14 h-14 text-[#d2c4ba] mx-auto" />
          <p className="text-[#7a7065] aura-display text-xl">All caught up — no active orders</p>
        </div>
      )}

      {/* Full-screen card grid: one card per active order */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr">
        {activeOrders.map((order) => {
          const orderAgeMin = Math.round((now - new Date(order.createdAt).getTime()) / 60000);
          const isUrgent = orderAgeMin > 10;
          const next = NEXT_STATUS[order.status];
          const isUpdating = updating === order.id;
          const groups = groupItems(order.items || []);
          const tableLabel =
            order.table?.name || (order.table?.number != null ? `Table ${order.table.number}` : null);

          return (
            <div
              key={order.id}
              className={`rounded-3xl bg-[#fcf9f4] border shadow-lg flex flex-col overflow-hidden transition ${
                isUrgent ? 'border-red-500/50' : order.status === 'ready' ? 'border-emerald-500/60' : 'border-[#e8e4dd]'
              }`}
            >
              {/* Card header */}
              <div
                className={`px-5 py-3 flex items-start justify-between border-b ${
                  isUrgent
                    ? 'bg-red-500/10 border-red-500/30'
                    : order.status === 'ready'
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-[#f6f3ee] border-[#e8e4dd]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#4b3621]">{order.orderNumber}</span>
                    {tableLabel && (
                      <span className="text-[10px] font-bold text-violet-700 bg-violet-500/10 px-1.5 py-0.5 rounded-full border border-violet-300">
                        {tableLabel}
                      </span>
                    )}
                  </div>
                  <h3 className="aura-display text-xl font-bold text-[#33210d] mt-0.5">{order.customerName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {order.type === 'delivery' ? (
                      <span className="text-[11px] text-blue-600 flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Delivery</span>
                    ) : order.type === 'dine-in' ? (
                      <span className="text-[11px] text-violet-600 flex items-center gap-1"><ShoppingBag className="w-3.5 h-3.5" /> Dine-In</span>
                    ) : (
                      <span className="text-[11px] text-[#4b3621] flex items-center gap-1"><ShoppingBag className="w-3.5 h-3.5" /> Pickup</span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                        isUrgent ? 'text-red-600' : 'text-[#7a7065]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {orderAgeMin < 1 ? '<1m' : `${orderAgeMin}m`}
                      {isUrgent && <span className="text-red-600">URGENT</span>}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items grouped by category */}
              <div className="px-5 py-4 space-y-4 flex-1 overflow-y-auto max-h-[320px]">
                {groups.map((group) => {
                  const Icon = group.Icon;
                  return (
                    <div key={group.label}>
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#7a7065] font-bold mb-1.5">
                        <Icon className="w-3.5 h-3.5" />
                        {group.label}
                      </div>
                      <div className="space-y-1">
                        {group.items.map((item, i) => {
                          const opts = parseOptions(item.options);
                          return (
                            <div key={i} className="flex items-baseline justify-between text-sm text-[#33210d]">
                              <span className="font-semibold">
                                <span className="text-[#4b3621] font-bold">{item.quantity}×</span> {item.menuItem?.name || 'Item'}
                                {opts && <span className="text-[#7a7065] font-normal"> · {opts}</span>}
                              </span>
                              <span className="text-xs text-[#4e453d]">{formatPrice(item.unitPrice * item.quantity)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                {order.notes && (
                  <div className="text-xs text-[#4b3621] italic bg-[#efe0cd]/60 border border-[#4b3621]/30 rounded-xl px-3 py-2">
                    💬 {order.notes}
                  </div>
                )}
              </div>

              {/* One-click status advance footer */}
              <div className="px-5 py-3 border-t border-[#e8e4dd] bg-[#f6f3ee]">
                {next && (
                  <button
                    onClick={() => advanceStatus(order)}
                    disabled={isUpdating}
                    className={`w-full inline-flex items-center justify-center gap-2 text-sm font-bold py-2.5 rounded-xl border transition ${
                      order.status === 'ready'
                        ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-500'
                        : order.status === 'preparing'
                          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-500'
                          : 'bg-[#4b3621] text-[#efe0cd] border-[#4b3621] hover:bg-[#33210d]'
                    } ${isUpdating ? 'opacity-50 cursor-wait' : ''}`}
                  >
                    <next.Icon className="w-4 h-4" />
                    {isUpdating ? 'Updating…' : next.label}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
