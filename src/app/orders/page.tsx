'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { INITIAL_ORDERS } from '@/lib/seed-data';
import { formatPrice } from '@/lib/utils';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>(INITIAL_ORDERS);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setOrders(data);
      }
    } catch {
      // Fallback to seed orders
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100">Order History & Live Status</h1>
            <p className="text-xs text-stone-500">Track active kitchen preparation and view past artisan receipts.</p>
          </div>

          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 bg-stone-200 dark:bg-stone-800 hover:bg-stone-300 dark:hover:bg-stone-700 text-xs font-semibold px-3 py-2 rounded-xl transition text-stone-800 dark:text-stone-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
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
                className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                      {order.orderNumber}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                      {order.customerName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                        isCompleted
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : isReady
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse'
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-extrabold text-stone-900 dark:text-stone-100">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <div className="text-xs text-stone-500 space-y-1">
                    <p>Order Type: <strong className="capitalize text-stone-800 dark:text-stone-200">{order.type}</strong></p>
                    <p>Date: {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>

                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center justify-center gap-1.5 bg-stone-900 hover:bg-stone-800 dark:bg-amber-500 dark:hover:bg-amber-600 text-white dark:text-stone-950 text-xs font-bold px-5 py-2.5 rounded-xl transition"
                  >
                    <span>Track Order Progress</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
