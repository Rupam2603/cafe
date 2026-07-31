'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Coffee,
  ShoppingBag,
  Calendar,
  Package,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  ArrowLeft,
  ChefHat,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const adminNav = [
    { name: 'Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Menu Management', href: '/admin/menu', icon: Coffee },
    { name: 'Kitchen Display', href: '/admin/kitchen', icon: ChefHat },
    { name: 'Order Kitchen Board', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Reservations', href: '/admin/reservations', icon: Calendar },
    { name: 'Inventory & Stock', href: '/admin/inventory', icon: Package },
    { name: 'Staff Roster', href: '/admin/staff', icon: Users },
    { name: 'Sales Analytics', href: '/admin/analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#fcf9f4] text-[#1c1c19] flex flex-col md:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-[#f0ede9] border-r border-[#e8e4dd] p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          {/* Admin Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-[#e8e4dd]">
            <div className="w-10 h-10 rounded-xl bg-[#4b3621] text-[#efe0cd] flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="aura-display text-lg font-bold text-[#33210d]">Aura Admin</h2>
              <span className="text-[10px] text-[#4b3621] uppercase tracking-widest font-semibold">
                Control Portal
              </span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#4b3621] text-[#efe0cd] shadow-md font-bold'
                      : 'text-[#4e453d] hover:text-[#33210d] hover:bg-[#e5e2dd]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Back to Customer Front */}
        <div className="pt-6 border-t border-[#e8e4dd]">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-bold text-[#4e453d] hover:text-[#4b3621] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Cafe Front</span>
          </Link>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#fcf9f4]">{children}</main>
    </div>
  );
}
