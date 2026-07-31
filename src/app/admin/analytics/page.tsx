'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, ShoppingBag, Star, Flame, RefreshCw, Clock, Coffee
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface AnalyticsData {
  kpis: { totalRevenue: number; totalOrders: number; avgOrderValue: number; paidOrdersCount: number };
  revenueChartData: { date: string; revenue: number; orders: number }[];
  categoryData: { category: string; revenue: number; percentage: number }[];
  topItems: { name: string; count: number; revenue: number }[];
  peakHoursData: { hour: number; label: string; orders: number }[];
  orderTypeData: { type: string; count: number }[];
}

const RANGE_OPTIONS = [
  { value: '1d', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
];

const CATEGORY_LABELS: Record<string, string> = {
  coffee: 'Specialty Coffee',
  tea: 'Tea & Cold Brew',
  bakery: 'Artisanal Bakery',
  mains: 'Brunch & Mains',
  desserts: 'Gourmet Desserts',
  beverages: 'Beverages',
};

const CATEGORY_COLORS: Record<string, string> = {
  coffee: 'from-amber-600 to-amber-400',
  tea: 'from-emerald-600 to-emerald-400',
  bakery: 'from-orange-600 to-orange-400',
  mains: 'from-blue-600 to-blue-400',
  desserts: 'from-pink-600 to-pink-400',
  beverages: 'from-violet-600 to-violet-400',
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('7d');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?range=${range}`);
      if (res.ok) setData(await res.json());
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const peakHours = data?.peakHoursData
    .filter((h) => h.orders > 0)
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 3) || [];

  const maxRevenue = data?.revenueChartData.reduce((max, d) => Math.max(max, d.revenue), 0) || 1;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-white">Sales & Analytics Dashboard</h1>
          <p className="text-xs text-stone-400 mt-1">Live revenue metrics, category performance, and peak hour insights.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-stone-900 p-1 rounded-xl border border-stone-800">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setRange(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${range === opt.value ? 'bg-amber-500 text-stone-950 font-bold' : 'text-stone-400 hover:text-stone-100'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="p-2 rounded-xl bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 transition"
          >
            <RefreshCw className={`w-4 h-4 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading && !data && (
        <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 text-amber-500 animate-spin" /></div>
      )}

      {data && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Revenue', value: formatPrice(data.kpis.totalRevenue), icon: DollarSign, trend: null },
              { label: 'Total Orders', value: data.kpis.totalOrders.toString(), icon: ShoppingBag, trend: null },
              { label: 'Avg Order Value', value: formatPrice(data.kpis.avgOrderValue), icon: TrendingUp, trend: null },
              { label: 'Paid Orders', value: data.kpis.paidOrdersCount.toString(), icon: Star, trend: null },
            ].map((kpi, i) => {
              const Icon = kpi.icon;
              return (
                <div key={i} className="p-5 rounded-3xl bg-stone-900 border border-stone-800 space-y-2">
                  <div className="flex justify-between items-center text-stone-400">
                    <span className="text-xs font-bold uppercase tracking-wider">{kpi.label}</span>
                    <Icon className="w-5 h-5 text-amber-400" />
                  </div>
                  <p className="font-serif text-2xl font-bold text-white">{kpi.value}</p>
                </div>
              );
            })}
          </div>

          {/* Revenue Chart */}
          {data.revenueChartData.length > 0 && (
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-400" />
                Revenue Over Time
              </h2>
              <div className="relative h-40">
                <div className="absolute inset-0 flex items-end gap-1 pb-6">
                  {data.revenueChartData.map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                      <div
                        className="w-full bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-lg transition-all duration-300 hover:from-amber-500 hover:to-amber-300 cursor-pointer"
                        style={{ height: `${Math.round((d.revenue / maxRevenue) * 120)}px` }}
                        title={`${d.date}: ${formatPrice(d.revenue)}`}
                      />
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-stone-950 border border-stone-700 px-2 py-1 rounded-lg text-[10px] text-amber-400 font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        {formatPrice(d.revenue)}
                        <br />{d.orders} orders
                      </div>
                    </div>
                  ))}
                </div>
                {/* Date labels */}
                <div className="absolute bottom-0 left-0 right-0 flex gap-1">
                  {data.revenueChartData.map((d) => (
                    <div key={d.date} className="flex-1 text-center text-[9px] text-stone-600 truncate">
                      {new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Breakdown */}
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-400" />
                Revenue by Category
              </h2>
              {data.categoryData.length === 0 ? (
                <p className="text-sm text-stone-500 text-center py-8">No sales data yet for this period.</p>
              ) : (
                <div className="space-y-4 pt-2">
                  {data.categoryData.map((cat) => {
                    const gradient = CATEGORY_COLORS[cat.category] || 'from-stone-600 to-stone-400';
                    return (
                      <div key={cat.category} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-stone-200">
                          <span>{CATEGORY_LABELS[cat.category] || cat.category}</span>
                          <span className="text-amber-400">{formatPrice(cat.revenue)} ({cat.percentage}%)</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-stone-950 border border-stone-800 overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${gradient} transition-all duration-700`}
                            style={{ width: `${cat.percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Peak Hours */}
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                Peak Roastery Hours
              </h2>
              {peakHours.length === 0 ? (
                <p className="text-sm text-stone-500 text-center py-8">No order data yet for peak hours.</p>
              ) : (
                <div className="space-y-3 pt-2">
                  {peakHours.map((h, i) => (
                    <div key={h.hour} className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-white text-sm">{h.label}</p>
                        <p className="text-stone-400 text-[11px]">
                          {i === 0 ? '🏆 Busiest Hour' : i === 1 ? '🥈 2nd Busiest' : '🥉 3rd Busiest'}
                        </p>
                      </div>
                      <span className="font-extrabold text-amber-400 text-sm">{h.orders} Orders</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 24-hour heatmap dots */}
              <div className="pt-3 border-t border-stone-800">
                <p className="text-xs text-stone-500 mb-2 font-semibold">24-Hour Activity</p>
                <div className="grid grid-cols-12 gap-1">
                  {data.peakHoursData.slice(0, 24).map((h) => {
                    const maxOrders = Math.max(...data.peakHoursData.map((d) => d.orders), 1);
                    const intensity = Math.min(1, h.orders / maxOrders);
                    return (
                      <div
                        key={h.hour}
                        title={`${h.label}: ${h.orders} orders`}
                        className="h-4 rounded-sm cursor-pointer transition hover:ring-1 hover:ring-amber-400"
                        style={{ backgroundColor: `rgba(217, 119, 6, ${0.05 + intensity * 0.95})` }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-[9px] text-stone-600 mt-1">
                  <span>12AM</span><span>6AM</span><span>12PM</span><span>6PM</span><span>11PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Top Selling Items */}
          {data.topItems.length > 0 && (
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Coffee className="w-5 h-5 text-amber-400" />
                Top Selling Items
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.topItems.map((item, i) => (
                  <div key={item.name} className="p-4 rounded-2xl bg-stone-950 border border-stone-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${i === 0 ? 'bg-amber-500 text-stone-950' : i === 1 ? 'bg-stone-600 text-stone-200' : i === 2 ? 'bg-amber-800 text-amber-200' : 'bg-stone-800 text-stone-400'}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-stone-200">{item.name}</p>
                        <p className="text-[11px] text-stone-500">{item.count} sold</p>
                      </div>
                    </div>
                    <span className="font-bold text-amber-400 text-sm">{formatPrice(item.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Type Breakdown */}
          {data.orderTypeData.length > 0 && (
            <div className="p-6 rounded-3xl bg-stone-900 border border-stone-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                Order Type Distribution
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {data.orderTypeData.map((type) => {
                  const total = data.orderTypeData.reduce((s, t) => s + t.count, 0);
                  const pct = total > 0 ? Math.round((type.count / total) * 100) : 0;
                  return (
                    <div key={type.type} className="p-5 rounded-2xl bg-stone-950 border border-stone-800 text-center space-y-2">
                      <p className="font-serif text-2xl font-bold text-amber-400">{pct}%</p>
                      <p className="text-xs text-stone-200 font-bold capitalize">{type.type.replace('-', ' ')}</p>
                      <p className="text-[11px] text-stone-500">{type.count} orders</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
