'use client';

import React, { useEffect, useState } from 'react';
import { ShoppingBag, Printer, CheckCircle2, Clock, RefreshCw, AlertCircle, Coffee, Truck } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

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
  pending: { label: 'Pending', bg: 'bg-stone-500/10', text: 'text-stone-400', border: 'border-stone-700' },
  preparing: { label: 'Preparing', bg: 'bg-amber-500/20', text: 'text-amber-300', border: 'border-amber-500' },
  ready: { label: 'Ready', bg: 'bg-blue-500/20', text: 'text-blue-300', border: 'border-blue-500' },
  completed: { label: 'Completed', bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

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
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchOrders(true), 30000);
    return () => clearInterval(interval);
  }, []);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white">Order Kitchen & Barista Board</h1>
          <p className="text-xs text-stone-400 mt-1">
            {activeCount} active order{activeCount !== 1 ? 's' : ''} · Auto-refreshes every 30s
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchOrders()}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-stone-900 border border-stone-800 hover:bg-stone-800 text-xs px-3.5 py-2 rounded-xl text-stone-300 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800">
            {['all', 'pending', 'preparing', 'ready', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? 'bg-amber-500 text-stone-950 font-bold'
                    : 'text-stone-400 hover:text-stone-100'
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
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20 space-y-3">
          <Coffee className="w-12 h-12 text-stone-700 mx-auto" />
          <p className="text-stone-400 font-serif text-lg">No {statusFilter !== 'all' ? statusFilter : ''} orders found</p>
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
              className={`p-6 rounded-3xl bg-stone-900 border shadow-lg flex flex-col justify-between transition ${isUrgent ? 'border-red-500/40' : 'border-stone-800'}`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex justify-between items-start border-b border-stone-800 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400">{order.orderNumber}</span>
                      {isUrgent && (
                        <span className="text-[10px] font-bold text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                          <AlertCircle className="w-2.5 h-2.5" /> {orderAge}m
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-lg font-bold text-white mt-0.5">{order.customerName}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      {order.type === 'delivery' ? (
                        <span className="text-[10px] text-blue-400 flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery</span>
                      ) : order.type === 'dine-in' ? (
                        <span className="text-[10px] text-violet-400 flex items-center gap-1"><Clock className="w-3 h-3" /> Dine-In</span>
                      ) : (
                        <span className="text-[10px] text-amber-400 flex items-center gap-1"><ShoppingBag className="w-3 h-3" /> Pickup</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                      {statusStyle.label}
                    </span>
                    <button
                      onClick={() => handlePrintTicket(order)}
                      className="p-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
                      title="Print Kitchen Ticket"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Delivery/Notes info */}
                {(order.address || order.notes) && (
                  <div className="text-xs text-stone-400 space-y-1 bg-stone-950/60 rounded-xl px-3 py-2">
                    {order.address && <p>📍 {order.address}</p>}
                    {order.notes && <p className="text-amber-300 italic">💬 {order.notes}</p>}
                  </div>
                )}

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {order.items?.map((item, i) => {
                    let opts = '';
                    try { opts = item.options ? JSON.parse(item.options).size || '' : ''; } catch {}
                    return (
                      <div key={i} className="flex justify-between text-stone-300">
                        <span>{item.quantity}x {item.menuItem?.name || 'Item'} {opts ? `(${opts})` : ''}</span>
                        <span className="font-bold text-amber-400">{formatPrice(item.unitPrice * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-stone-800 space-y-2 mt-4">
                <div className="flex justify-between items-center text-xs font-bold text-white mb-2">
                  <span>Total: {formatPrice(order.totalAmount)}</span>
                  <span className={`capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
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
                          isActive ? `${cfg.bg} ${cfg.text} ${cfg.border}` : 'border-stone-800 text-stone-400 hover:text-white hover:bg-stone-800'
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
