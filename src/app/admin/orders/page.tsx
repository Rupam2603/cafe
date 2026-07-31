'use client';

import React, { useEffect, useState } from 'react';
import { ShoppingBag, Printer, CheckCircle2, Clock, RefreshCw, AlertCircle, Coffee, Truck } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { joinAdminRoom } from '@/lib/socket-client';

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  type: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  notes?: string;
  address?: string;
  createdAt: string;
  items: { quantity: number; unitPrice: number; menuItem?: { name: string }; options?: string }[];
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  pending: { label: 'Pending', bg: 'bg-[#e8e4dd]', text: 'text-[#4e453d]', border: 'border-[#d2c4ba]' },
  preparing: { label: 'Preparing', bg: 'bg-[#efe0cd]', text: 'text-[#4b3621]', border: 'border-[#4b3621]/40' },
  ready: { label: 'Ready', bg: 'bg-blue-500/10', text: 'text-blue-600', border: 'border-blue-500/40' },
  completed: { label: 'Completed', bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/40' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setOrders(data);
      }
    } catch {
      // keep current
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Realtime: join the admin room to receive new/updated orders instantly.
  useEffect(() => {
    const socket = joinAdminRoom();
    const handleConnect = () => setSocketConnected(true);
    const handleDisconnect = () => setSocketConnected(false);
    const handleNew = (order: Order) => {
      if (!order?.id) return;
      setOrders((prev) => (prev.some((o) => o.id === order.id) ? prev : [order, ...prev]));
    };
    const handleUpdated = (order: Order) => {
      if (!order?.id) return;
      setOrders((prev) => (prev.some((o) => o.id === order.id)
        ? prev.map((o) => (o.id === order.id ? { ...o, ...order } : o))
        : [order, ...prev]));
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
  }, []);

  // Polling fallback when the socket is unavailable.
  useEffect(() => {
    if (socketConnected) return;
    const interval = setInterval(() => fetchOrders(true), 30000);
    return () => clearInterval(interval);
  }, [socketConnected]);

  const updateOrderStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
      }
    } catch {
      // ignore
    } finally {
      setUpdating(null);
    }
  };

  const handlePrintTicket = (order: Order) => {
    const items = order.items.map((i) => `  ${i.quantity}x ${i.menuItem?.name || 'Item'} — ${formatPrice(i.unitPrice * i.quantity)}`).join('\n');
    const ticket = `
╔══════════════════════════════╗
  AURA ARTISAN CAFE — KITCHEN TICKET
  Order: ${order.orderNumber}
  Customer: ${order.customerName}
  Type: ${order.type.toUpperCase()}
  ${order.address ? `Address: ${order.address}` : ''}
  ${order.notes ? `Notes: ${order.notes}` : ''}
──────────────────────────────
${items}
──────────────────────────────
  TOTAL: ${formatPrice(order.totalAmount)}
╚══════════════════════════════╝`;
    alert(ticket);
  };

  const filtered = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);
  const activeCount = orders.filter((o) => !['completed', 'delivered'].includes(o.status)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">Order Kitchen & Barista Board</h1>
          <p className="text-xs text-[#4e453d] mt-1">
            {activeCount} active order{activeCount !== 1 ? 's' : ''} ·{' '}
            {socketConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                Live updates
              </span>
            ) : (
              'Auto-refreshes every 30s'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchOrders()}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#f6f3ee] border border-[#e8e4dd] hover:bg-[#e5e2dd] text-xs px-3.5 py-2 rounded-xl text-[#4b3621] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4b3621] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-[#f0ede9] p-1 rounded-xl border border-[#e8e4dd]">
            {['all', 'pending', 'preparing', 'ready', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? 'bg-[#4b3621] text-[#efe0cd] font-bold'
                    : 'text-[#4e453d] hover:text-[#33210d]'
                }`}
              >
                {status}
                {status !== 'all' && (
                  <span className="ml-1 text-[10px] opacity-60">
                    ({orders.filter((o) => o.status === status).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && orders.length === 0 && (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 text-[#4b3621] animate-spin" />
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20 space-y-3">
          <Coffee className="w-12 h-12 text-[#d2c4ba] mx-auto" />
          <p className="text-[#7a7065] aura-display text-lg">No {statusFilter !== 'all' ? statusFilter : ''} orders found</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((order) => {
          const statusStyle = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
          const isUpdating = updating === order.id;
          const orderAge = Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000);
          const isUrgent = orderAge > 15 && !['completed', 'delivered'].includes(order.status);

          return (
            <div
              key={order.id}
              className={`p-6 rounded-3xl bg-[#fcf9f4] border shadow-lg flex flex-col justify-between transition ${isUrgent ? 'border-red-500/40' : 'border-[#e8e4dd]'}`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-[#e8e4dd] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#4b3621]">{order.orderNumber}</span>
                      {isUrgent && (
                        <span className="text-[10px] font-bold text-red-600 bg-red-500/10 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                          <AlertCircle className="w-2.5 h-2.5" /> {orderAge}m
                        </span>
                      )}
                    </div>
                    <h3 className="aura-display text-lg font-bold text-[#33210d] mt-0.5">{order.customerName}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      {order.type === 'delivery' ? (
                        <span className="text-[10px] text-blue-600 flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery</span>
                      ) : order.type === 'dine-in' ? (
                        <span className="text-[10px] text-violet-600 flex items-center gap-1"><Clock className="w-3 h-3" /> Dine-In</span>
                      ) : (
                        <span className="text-[10px] text-[#4b3621] flex items-center gap-1"><ShoppingBag className="w-3 h-3" /> Pickup</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                      {statusStyle.label}
                    </span>
                    <button
                      onClick={() => handlePrintTicket(order)}
                      className="p-1.5 rounded-xl bg-[#f0ede9] hover:bg-[#e5e2dd] text-[#4e453d] transition"
                      title="Print Kitchen Ticket"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Delivery/Notes info */}
                {(order.address || order.notes) && (
                  <div className="text-xs text-[#4e453d] space-y-1 bg-[#f6f3ee] border border-[#e8e4dd] rounded-xl px-3 py-2">
                    {order.address && <p>📍 {order.address}</p>}
                    {order.notes && <p className="text-[#4b3621] italic">💬 {order.notes}</p>}
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {order.items?.map((item, i) => {
                    let opts = '';
                    try { opts = item.options ? JSON.parse(item.options).size || '' : ''; } catch {}
                    return (
                      <div key={i} className="flex justify-between text-[#33210d]">
                        <span>{item.quantity}x {item.menuItem?.name || 'Item'} {opts ? `(${opts})` : ''}</span>
                        <span className="font-bold text-[#4b3621]">{formatPrice(item.unitPrice * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-[#e8e4dd] space-y-2 mt-4">
                <div className="flex justify-between items-center text-xs font-bold text-[#33210d] mb-2">
                  <span>Total: {formatPrice(order.totalAmount)}</span>
                  <span className={`capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-[#4b3621]'}`}>
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {(['preparing', 'ready', 'completed'] as const).map((s) => {
                    const cfg = STATUS_CONFIG[s];
                    const isActive = order.status === s;
                    return (
                      <button
                        key={s}
                        onClick={() => updateOrderStatus(order.id, s)}
                        disabled={isUpdating}
                        className={`py-1.5 rounded-lg border transition ${
                          isActive ? `${cfg.bg} ${cfg.text} ${cfg.border}` : 'border-[#e8e4dd] text-[#7a7065] hover:text-[#33210d] hover:bg-[#f6f3ee]'
                        } ${isUpdating ? 'opacity-50 cursor-wait' : ''}`}
                      >
                        {isUpdating && isActive ? <RefreshCw className="w-3 h-3 mx-auto animate-spin" /> : cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
