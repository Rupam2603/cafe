'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import { User, ShoppingBag, Calendar, Award, Edit3, Check, X, RefreshCw, LogOut, Star, TrendingUp } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface ProfileData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  createdAt: string;
  totalOrders: number;
  totalSpend: number;
  loyaltyBalance: number;
  loyaltyTier: string;
  recentOrders: { id: string; orderNumber: string; totalAmount: number; status: string; createdAt: string }[];
}

const TIER_STYLES: Record<string, string> = {
  Bronze: 'bg-amber-800/20 text-amber-600 dark:text-amber-400 border-amber-700/30',
  Silver: 'bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-500/30',
  Gold: 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30',
  Platinum: 'bg-violet-500/20 text-violet-600 dark:text-violet-300 border-violet-500/30',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-stone-500/10 text-stone-500',
  preparing: 'bg-amber-500/10 text-amber-500',
  ready: 'bg-blue-500/10 text-blue-500',
  completed: 'bg-emerald-500/10 text-emerald-500',
  delivered: 'bg-emerald-500/10 text-emerald-500',
  cancelled: 'bg-red-500/10 text-red-500',
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    try {
      const res = await fetch('/api/users/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setEditName(data.name || '');
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleSaveName = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName }),
      });
      if (res.ok) {
        await fetchProfile();
        setEditing(false);
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <User className="w-16 h-16 text-amber-500 mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">Sign in to view profile</h1>
          <p className="text-sm text-stone-500">You need to be signed in to access your profile.</p>
          <Link href="/login" className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const displayName = profile?.name || session?.user?.name || 'Guest';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  const tier = profile?.loyaltyTier || 'Bronze';
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '2024';

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Profile Card */}
        <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-stone-950 font-bold text-3xl flex items-center justify-center shadow-lg shrink-0 ring-4 ring-amber-500/20">
              {initials}
            </div>

            {/* Info */}
            <div className="text-center sm:text-left space-y-2 flex-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className={`text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider border ${TIER_STYLES[tier] || TIER_STYLES.Bronze}`}>
                  <Star className="w-3 h-3 inline mr-1" />
                  {tier} Member
                </span>
              </div>

              {editing ? (
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 bg-transparent border-b-2 border-amber-500 focus:outline-none px-1"
                    autoFocus
                  />
                  <button onClick={handleSaveName} disabled={saving} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => setEditing(false)} className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <h1 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">{displayName}</h1>
                  <button onClick={() => setEditing(true)} className="p-1.5 rounded-lg text-stone-400 hover:text-amber-500 hover:bg-amber-500/10 transition">
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <p className="text-sm text-stone-500">
                {profile?.email || session?.user?.email} · Member since {memberSince}
              </p>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-2 text-xs font-semibold text-stone-400 hover:text-red-400 transition px-3 py-2 rounded-xl hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-stone-100 dark:border-stone-800">
            <div className="text-center">
              <p className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">{profile?.totalOrders || 0}</p>
              <p className="text-xs text-stone-500 mt-0.5">Total Orders</p>
            </div>
            <div className="text-center border-x border-stone-100 dark:border-stone-800">
              <p className="font-serif text-2xl font-bold text-amber-600 dark:text-amber-400">{formatPrice(profile?.totalSpend || 0)}</p>
              <p className="text-xs text-stone-500 mt-0.5">Total Spent</p>
            </div>
            <div className="text-center">
              <p className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">{(profile?.loyaltyBalance || 0).toLocaleString()}</p>
              <p className="text-xs text-stone-500 mt-0.5">Loyalty Points</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link href="/orders" className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/40 transition shadow-sm space-y-3 group">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-stone-950 transition">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Order History</h3>
            <p className="text-xs text-stone-500">View live status and past receipts.</p>
          </Link>

          <Link href="/reservations" className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/40 transition shadow-sm space-y-3 group">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-stone-950 transition">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Reservations</h3>
            <p className="text-xs text-stone-500">Manage upcoming table bookings.</p>
          </Link>

          <Link href="/loyalty" className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/40 transition shadow-sm space-y-3 group">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-stone-950 transition">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">Loyalty Rewards</h3>
            <p className="text-xs text-stone-500">{(profile?.loyaltyBalance || 0).toLocaleString()} points available to redeem.</p>
          </Link>
        </div>

        {/* Recent Orders */}
        {profile?.recentOrders && profile.recentOrders.length > 0 && (
          <div className="p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                Recent Orders
              </h2>
              <Link href="/orders" className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-semibold">View All</Link>
            </div>
            <div className="space-y-2">
              {profile.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 hover:border-amber-500/40 transition"
                >
                  <div>
                    <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">{order.orderNumber}</span>
                    <p className="text-[11px] text-stone-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${STATUS_COLORS[order.status] || STATUS_COLORS.pending}`}>
                      {order.status}
                    </span>
                    <span className="font-bold text-sm text-stone-900 dark:text-stone-100">{formatPrice(order.totalAmount)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
