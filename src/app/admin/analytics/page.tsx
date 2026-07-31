'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, ShoppingBag, RotateCcw, Flame, RefreshCw, Clock, Coffee
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface AnalyticsData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    paidOrdersCount: number;
    refundRate: number;
    refundedCount: number;
  };
  revenueChartData: { date: string; revenue: number; orders: number }[];
  categoryData: { category: string; revenue: number; percentage: number }[];
  topItems: { name: string; count: number; revenue: number }[];
  peakHoursData: { hour: number; label: string; orders: number }[];
  orderTypeData: { type: string; count: number }[];
}

const RANGE_OPTIONS = [
  { value: '1d', label: 'Today' },
  { value: '7d', label: 'Last 7 Days' },
  { value: 'month', label: 'This Month' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'custom', label: 'Custom' },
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
  coffee: 'from-[#4b3621] to-[#bd9f83]',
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
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const defaultCustomRange = () => {
    const toD = new Date();
    const fromD = new Date();
    fromD.setDate(fromD.getDate() - 6);
    setCustomTo(toD.toISOString().split('T')[0]);
    setCustomFrom(fromD.toISOString().split('T')[0]);
  };

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ range });
      if (range === 'custom') {
        if (customFrom) params.set('from', customFrom);
        if (customTo) params.set('to', customTo);
      }
      const res = await fetch(`/api/admin/analytics?${params.toString()}`);
      if (res.ok) setData(await res.json());
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [range, customFrom, customTo]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const peakHours = data?.peakHoursData
    .filter((h) => h.orders > 0)
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 3) || [];

  const maxRevenue = data?.revenueChartData.reduce((max, d) => Math.max(max, d.revenue), 0) || 1;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">Sales & Analytics Dashboard</h1>
          <p className="text-xs text-[#4e453d] mt-1">Live revenue metrics, category performance, and peak hour insights.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#f0ede9] p-1 rounded-xl border border-[#e8e4dd]">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  setRange(opt.value);
                  if (opt.value === 'custom' && !customFrom) defaultCustomRange();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${range === opt.value ? 'bg-[#4b3621] text-[#efe0cd] font-bold' : 'text-[#4e453d] hover:text-[#33210d]'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {range === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customFrom}
                max={customTo || undefined}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="bg-[#f6f3ee] border border-[#d2c4ba] rounded-lg px-2 py-1.5 text-xs text-[#33210d]"
              />
              <span className="text-[#80756c] text-xs">→</span>
              <input
                type="date"
                value={customTo}
                min={customFrom || undefined}
                onChange={(e) => setCustomTo(e.target.value)}
                className="bg-[#f6f3ee] border border-[#d2c4ba] rounded-lg px-2 py-1.5 text-xs text-[#33210d]"
              />
            </div>
          )}
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="p-2 rounded-xl bg-[#f6f3ee] border border-[#e8e4dd] hover:bg-[#e5e2dd] text-[#4b3621] transition"
          >
            <RefreshCw className={`w-4 h-4 text-[#4b3621] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading && !data && (
        <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 text-[#4b3621] animate-spin" /></div>
      )}

      {data && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Revenue', value: formatPrice(data.kpis.totalRevenue), icon: DollarSign, trend: null as string | null },
              { label: 'Total Orders', value: data.kpis.totalOrders.toString(), icon: ShoppingBag, trend: null as string | null },
              { label: 'Avg Order Value', value: formatPrice(data.kpis.avgOrderValue), icon: TrendingUp, trend: null as string | null },
              { label: 'Refund Rate', value: `${data.kpis.refundRate}%`, icon: RotateCcw, trend: data.kpis.refundedCount > 0 ? `${data.kpis.refundedCount} order${data.kpis.refundedCount !== 1 ? 's' : ''} refunded` : 'No refunds yet' },
            ].map((kpi, i) => {
              const Icon = kpi.icon;
              return (
                <div key={i} className="p-5 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-2">
                  <div className="flex justify-between items-center text-[#7a7065]">
                    <span className="text-xs font-bold uppercase tracking-wider">{kpi.label}</span>
                    <Icon className="w-5 h-5 text-[#4b3621]" />
                  </div>
                  <p className="aura-display text-2xl font-bold text-[#33210d]">{kpi.value}</p>
                  {kpi.trend && <p className="text-[10px] text-[#7a7065]">{kpi.trend}</p>}
                </div>
              );
            })}
          </div>

          {/* Revenue Chart */}
          {data.revenueChartData.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#4b3621]" />
                Revenue Over Time
              </h2>
              <div className="relative h-40">
                <div className="absolute inset-0 flex items-end gap-1 pb-6">
                  {data.revenueChartData.map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-1 group relative">
                      <div
                        className="w-full bg-gradient-to-t from-[#4b3621] to-[#bd9f83] rounded-t-lg transition-all duration-300 hover:from-[#33210d] hover:to-[#4b3621] cursor-pointer"
                        style={{ height: `${Math.round((d.revenue / maxRevenue) * 120)}px` }}
                        title={`${d.date}: ${formatPrice(d.revenue)}`}
                      />
                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-[#33210d] border border-[#4b3621] px-2 py-1 rounded-lg text-[10px] text-[#efe0cd] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                        {formatPrice(d.revenue)}
                        <br />{d.orders} orders
                      </div>
                    </div>
                  ))}
                </div>
                {/* Date labels */}
                <div className="absolute bottom-0 left-0 right-0 flex gap-1">
                  {data.revenueChartData.map((d) => (
                    <div key={d.date} className="flex-1 text-center text-[9px] text-[#7a7065] truncate">
                      {new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Breakdown */}
            <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#4b3621]" />
                Revenue by Category
              </h2>
              {data.categoryData.length === 0 ? (
                <p className="text-sm text-[#7a7065] text-center py-8">No sales data yet for this period.</p>
              ) : (
                <div className="space-y-4 pt-2">
                  {data.categoryData.map((cat) => {
                    const gradient = CATEGORY_COLORS[cat.category] || 'from-stone-600 to-stone-400';
                    return (
                      <div key={cat.category} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-[#33210d]">
                          <span>{CATEGORY_LABELS[cat.category] || cat.category}</span>
                          <span className="text-[#4b3621]">{formatPrice(cat.revenue)} ({cat.percentage}%)</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-[#f0ede9] border border-[#e8e4dd] overflow-hidden">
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
            <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#4b3621]" />
                Peak Roastery Hours
              </h2>
              {peakHours.length === 0 ? (
                <p className="text-sm text-[#7a7065] text-center py-8">No order data yet for peak hours.</p>
              ) : (
                <div className="space-y-3 pt-2">
                  {peakHours.map((h, i) => (
                    <div key={h.hour} className="p-4 rounded-2xl bg-[#f6f3ee] border border-[#e8e4dd] flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#33210d] text-sm">{h.label}</p>
                        <p className="text-[#7a7065] text-[11px]">
                          {i === 0 ? '🏆 Busiest Hour' : i === 1 ? '🥈 2nd Busiest' : '🥉 3rd Busiest'}
                        </p>
                      </div>
                      <span className="font-extrabold text-[#4b3621] text-sm">{h.orders} Orders</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 24-hour heatmap dots */}
              <div className="pt-3 border-t border-[#e8e4dd]">
                <p className="text-xs text-[#7a7065] mb-2 font-semibold">24-Hour Activity</p>
                <div className="grid grid-cols-12 gap-1">
                  {data.peakHoursData.slice(0, 24).map((h) => {
                    const maxOrders = Math.max(...data.peakHoursData.map((d) => d.orders), 1);
                    const intensity = Math.min(1, h.orders / maxOrders);
                    return (
                      <div
                        key={h.hour}
                        title={`${h.label}: ${h.orders} orders`}
                        className="h-4 rounded-sm cursor-pointer transition hover:ring-1 hover:ring-[#4b3621]"
                        style={{ backgroundColor: `rgba(75, 54, 33, ${0.05 + intensity * 0.95})` }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-[9px] text-[#7a7065] mt-1">
                  <span>12AM</span><span>6AM</span><span>12PM</span><span>6PM</span><span>11PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Top Selling Items */}
          {data.topItems.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d] flex items-center gap-2">
                <Coffee className="w-5 h-5 text-[#4b3621]" />
                Top Selling Items
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.topItems.map((item, i) => (
                  <div key={item.name} className="p-4 rounded-2xl bg-[#f6f3ee] border border-[#e8e4dd] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${i === 0 ? 'bg-[#4b3621] text-[#efe0cd]' : i === 1 ? 'bg-[#80756c] text-[#fcf9f4]' : i === 2 ? 'bg-[#4b3621]/60 text-[#efe0cd]' : 'bg-[#e5e2dd] text-[#4e453d]'}`}>
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#33210d]">{item.name}</p>
                        <p className="text-[11px] text-[#7a7065]">{item.count} sold</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#4b3621] text-sm">{formatPrice(item.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Type Breakdown */}
          {data.orderTypeData.length > 0 && (
            <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
              <h2 className="aura-display text-xl font-bold text-[#33210d] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#4b3621]" />
                Order Type Distribution
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {data.orderTypeData.map((type) => {
                  const total = data.orderTypeData.reduce((s, t) => s + t.count, 0);
                  const pct = total > 0 ? Math.round((type.count / total) * 100) : 0;
                  return (
                    <div key={type.type} className="p-5 rounded-2xl bg-[#f6f3ee] border border-[#e8e4dd] text-center space-y-2">
                      <p className="aura-display text-2xl font-bold text-[#4b3621]">{pct}%</p>
                      <p className="text-xs text-[#33210d] font-bold capitalize">{type.type.replace('-', ' ')}</p>
                      <p className="text-[11px] text-[#7a7065]">{type.count} orders</p>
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
