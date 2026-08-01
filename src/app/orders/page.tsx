'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users/me');
      const data = await response.json();
      if (response.ok && Array.isArray(data.recentOrders)) {
        setOrders(data.recentOrders);
      } else if (response.status === 401) {
        setOrders([]);
      }
    } catch {
      // Fallback to empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-[#fcf9f4] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e8e4dd] pb-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="aura-display text-3xl font-bold text-[#33210d]">Order History & Live Status</h1>
            <p className="text-xs text-[#4e453d]">Track active kitchen preparation and view past artisan receipts.</p>
          </div>

          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f0ede9] px-3 py-2 text-xs font-semibold text-[#4b3621] transition hover:bg-[#e5e2dd]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>

        <div className="space-y-4">
          {orders.map((order) => {
            const isCompleted = order.status === 'completed';
            const isPreparing = order.status === 'preparing';
            const isReady = order.status === 'ready';

            return (
              <div
                key={order.id}
                className="space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-[#e8e4dd] pb-3 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#4b3621]">
                      {order.orderNumber}
                    </span>
                    <h3 className="aura-display text-lg font-bold text-[#33210d]">
                      {order.customerName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        isCompleted
                          ? 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-600'
                          : isReady
                          ? 'animate-pulse border border-[#4b3621]/20 bg-[#efe0cd] text-[#4b3621]'
                          : 'border border-blue-500/20 bg-blue-500/10 text-blue-600'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-extrabold text-[#33210d]">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                  <div className="space-y-1 text-xs text-[#4e453d]">
                    <p>Order Type: <strong className="capitalize text-[#33210d]">{order.type}</strong></p>
                    <p>Date: {new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                  </div>

                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4b3621] px-5 py-2.5 text-xs font-bold text-[#efe0cd] transition hover:bg-[#33210d]"
                  >
                    <span>Track Order Progress</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
