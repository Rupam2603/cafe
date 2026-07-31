'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DollarSign, ShoppingBag, Calendar, AlertTriangle, TrendingUp, ArrowRight, Clock, RefreshCw } from 'lucide-react';
import { INITIAL_ORDERS, INITIAL_RESERVATIONS, INITIAL_INVENTORY } from '@/lib/seed-data';
import { formatPrice } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<any[]>(INITIAL_ORDERS);
  const [reservations, setReservations] = useState<any[]>(INITIAL_RESERVATIONS);
  const [inventory, setInventory] = useState<any[]>(INITIAL_INVENTORY);
  const [loading, setLoading] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [ordRes, resRes, invRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/reservations'),
        fetch('/api/inventory'),
      ]);

      if (ordRes.ok) {
        const ordData = await ordRes.json();
        if (Array.isArray(ordData) && ordData.length > 0) setOrders(ordData);
      }
      if (resRes.ok) {
        const resData = await resRes.json();
        if (Array.isArray(resData) && resData.length > 0) setReservations(resData);
      }
      if (invRes.ok) {
        const invData = await invRes.json();
        if (Array.isArray(invData) && invData.length > 0) setInventory(invData);
      }
    } catch {
      // Keep fallbacks
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;
  const todayReservationsCount = reservations.length;
  const lowStockCount = inventory.filter((inv) => inv.stockQuantity <= inv.minThreshold).length;

  return (
    <div className="space-y-8">
      {/* Top Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e8e4dd] pb-4">
        <div>
          <h1 className="aura-display text-3xl font-bold text-[#33210d]">Dashboard Overview</h1>
          <p className="text-xs text-[#4e453d]">Live operational status, revenue metrics, and inventory alerts.</p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="inline-flex items-center gap-2 bg-[#f6f3ee] border border-[#e8e4dd] hover:bg-[#e5e2dd] text-xs px-3.5 py-2 rounded-xl text-[#4b3621] transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#4b3621] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Data</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-2">
          <div className="flex justify-between items-center text-[#7a7065]">
            <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-[#4b3621]" />
          </div>
          <p className="aura-display text-3xl font-bold text-[#33210d]">{formatPrice(totalRevenue)}</p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.2% from yesterday</span>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-2">
          <div className="flex justify-between items-center text-[#7a7065]">
            <span className="text-xs font-bold uppercase tracking-wider">Active Orders</span>
            <ShoppingBag className="w-5 h-5 text-[#4b3621]" />
          </div>
          <p className="aura-display text-3xl font-bold text-[#33210d]">{activeOrdersCount}</p>
          <p className="text-[11px] text-[#7a7065]">Kitchen & Barista preparing</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-2">
          <div className="flex justify-between items-center text-[#7a7065]">
            <span className="text-xs font-bold uppercase tracking-wider">Total Tables Booked</span>
            <Calendar className="w-5 h-5 text-[#4b3621]" />
          </div>
          <p className="aura-display text-3xl font-bold text-[#33210d]">{todayReservationsCount}</p>
          <p className="text-[11px] text-[#7a7065]">Reservations on record</p>
        </div>

        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-2">
          <div className="flex justify-between items-center text-[#7a7065]">
            <span className="text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
            <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce" />
          </div>
          <p className="aura-display text-3xl font-bold text-red-600">{lowStockCount}</p>
          <p className="text-[11px] text-[#7a7065]">Requires restock attention</p>
        </div>
      </div>

      {/* Grid Section: Live Orders & Table Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-[#e8e4dd] pb-3">
            <h2 className="aura-display text-lg font-bold text-[#33210d]">Live Kitchen Orders</h2>
            <Link href="/admin/orders" className="text-xs text-[#4b3621] hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 5).map((ord) => (
              <div key={ord.id} className="p-3.5 rounded-2xl bg-[#f6f3ee] border border-[#e8e4dd] flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#4b3621]">{ord.orderNumber}</span>
                  <p className="text-xs text-[#33210d] font-semibold">{ord.customerName} • {ord.type}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full uppercase bg-[#efe0cd] text-[#4b3621]">
                    {ord.status}
                  </span>
                  <p className="text-xs font-bold text-[#33210d] mt-0.5">{formatPrice(ord.totalAmount)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reservations Summary */}
        <div className="p-6 rounded-3xl bg-[#fcf9f4] border border-[#e8e4dd] shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-[#e8e4dd] pb-3">
            <h2 className="aura-display text-lg font-bold text-[#33210d]">Upcoming Table Bookings</h2>
            <Link href="/admin/reservations" className="text-xs text-[#4b3621] hover:underline flex items-center gap-1">
              <span>Manage Tables</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {reservations.slice(0, 5).map((res) => (
              <div key={res.id} className="p-3.5 rounded-2xl bg-[#f6f3ee] border border-[#e8e4dd] flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-[#4b3621]">{res.resNumber}</span>
                  <p className="text-xs text-[#33210d] font-semibold">{res.name} ({res.partySize} Guests)</p>
                  <p className="text-[11px] text-[#7a7065]">{res.time} • {res.seatingArea}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 uppercase">
                  {res.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
