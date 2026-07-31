'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { signOut } from 'next-auth/react';
import { User, ShoppingBag, Calendar, Award, Edit3, Check, X, RefreshCw, LogOut, Star, TrendingUp, Camera } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface ProfileData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  phone: string | null;
  role: string;
  createdAt: string;
  totalOrders: number;
  totalSpend: number;
  loyaltyBalance: number;
  loyaltyTier: string;
  recentOrders: { id: string; orderNumber: string; totalAmount: number; status: string; createdAt: string }[];
}

const TIER_STYLES: Record<string, string> = {
  Bronze: 'bg-[#efe0cd] text-[#4b3621] border-[#4b3621]/30',
  Silver: 'bg-[#e8e4dd] text-[#675d4e] border-[#675d4e]/30',
  Gold: 'bg-[#f3e6c8] text-[#8a6a1f] border-[#c9a93f]/40',
  Platinum: 'bg-[#e6e2f3] text-[#5b4f9e] border-[#5b4f9e]/30',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-[#e8e4dd] text-[#675d4e]',
  preparing: 'bg-[#efe0cd] text-[#4b3621]',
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
  const [editPhone, setEditPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const fetchProfile = async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    try {
      const res = await fetch('/api/users/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setEditName(data.name || '');
        setEditPhone(data.phone || '');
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

  const handleSaveProfile = async () => {
    if (!editName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, phone: editPhone }),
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

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    setAvatarError('');
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await fetch('/api/users/avatar', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setAvatarError(data.error || 'Avatar upload failed');
        return;
      }
      await fetchProfile();
    } catch {
      setAvatarError('Avatar upload failed. Please try again.');
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-[#4b3621]" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fcf9f4] p-4">
        <div className="max-w-sm space-y-4 text-center">
          <User className="mx-auto h-16 w-16 text-[#4b3621]" />
          <h1 className="aura-display text-2xl font-bold text-[#33210d]">Sign in to view profile</h1>
          <p className="text-sm text-[#4e453d]">You need to be signed in to access your profile.</p>
          <Link href="/login" className="inline-block rounded-xl bg-[#4b3621] px-6 py-3 text-sm font-bold text-[#efe0cd] transition hover:bg-[#33210d]">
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
    <div className="min-h-screen bg-[#fcf9f4] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">

        {/* Profile Card */}
        <div className="rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#4b3621] text-3xl font-bold text-[#efe0cd] shadow-lg ring-4 ring-[#4b3621]/15">
                {profile?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.image} alt="Profile avatar" className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                title="Upload avatar"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#4b3621] text-[#efe0cd] shadow-md transition hover:bg-[#33210d] disabled:opacity-50"
              >
                {avatarUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="hidden"
              />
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
                <div className="flex flex-col items-center sm:items-start gap-1.5">
                  <div className="flex items-center gap-2 justify-center sm:justify-start">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="aura-display border-b-2 border-[#4b3621] bg-transparent px-1 text-xl font-bold text-[#33210d] focus:outline-none"
                      autoFocus
                    />
                    <button onClick={handleSaveProfile} disabled={saving} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition">
                      <Check className="w-4 h-4" />
                    </button>
                    <button onClick={() => setEditing(false)} className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Phone number (optional)"
                    className="w-full max-w-xs border-b border-[#d2c4ba] bg-transparent px-1 text-sm text-[#4e453d] focus:border-[#4b3621] focus:outline-none"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <h1 className="aura-display text-2xl font-bold text-[#33210d]">{displayName}</h1>
                  <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-[#7a7065] transition hover:bg-[#efe0cd] hover:text-[#4b3621]">
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              )}

              <p className="text-sm text-[#4e453d]">
                {profile?.email || session?.user?.email}
                {profile?.phone ? ` · ${profile.phone}` : ''} · Member since {memberSince}
              </p>
              {avatarError && <p className="text-xs text-red-500">{avatarError}</p>}
            </div>

            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#7a7065] transition hover:bg-[#ffdad6] hover:text-[#ba1a1a]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Stats Row */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#e8e4dd] pt-6">
            <div className="text-center">
              <p className="aura-display text-2xl font-bold text-[#33210d]">{profile?.totalOrders || 0}</p>
              <p className="mt-0.5 text-xs text-[#4e453d]">Total Orders</p>
            </div>
            <div className="border-x border-[#e8e4dd] text-center">
              <p className="aura-display text-2xl font-bold text-[#4b3621]">{formatPrice(profile?.totalSpend || 0)}</p>
              <p className="mt-0.5 text-xs text-[#4e453d]">Total Spent</p>
            </div>
            <div className="text-center">
              <p className="aura-display text-2xl font-bold text-[#33210d]">{(profile?.loyaltyBalance || 0).toLocaleString()}</p>
              <p className="mt-0.5 text-xs text-[#4e453d]">Loyalty Points</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Link href="/orders" className="group space-y-3 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm transition hover:border-[#4b3621]/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#efe0cd] text-[#4b3621] transition group-hover:bg-[#4b3621] group-hover:text-[#efe0cd]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h3 className="aura-display text-lg font-bold text-[#33210d]">Order History</h3>
            <p className="text-xs text-[#4e453d]">View live status and past receipts.</p>
          </Link>

          <Link href="/reservations" className="group space-y-3 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm transition hover:border-[#4b3621]/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#efe0cd] text-[#4b3621] transition group-hover:bg-[#4b3621] group-hover:text-[#efe0cd]">
              <Calendar className="h-5 w-5" />
            </div>
            <h3 className="aura-display text-lg font-bold text-[#33210d]">Reservations</h3>
            <p className="text-xs text-[#4e453d]">Manage upcoming table bookings.</p>
          </Link>

          <Link href="/loyalty" className="group space-y-3 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow-sm transition hover:border-[#4b3621]/40">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#efe0cd] text-[#4b3621] transition group-hover:bg-[#4b3621] group-hover:text-[#efe0cd]">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="aura-display text-lg font-bold text-[#33210d]">Loyalty Rewards</h3>
            <p className="text-xs text-[#4e453d]">{(profile?.loyaltyBalance || 0).toLocaleString()} points available to redeem.</p>
          </Link>
        </div>

        {/* Recent Orders */}
        {profile?.recentOrders && profile.recentOrders.length > 0 && (
          <div className="space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow">
            <div className="flex items-center justify-between">
              <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
                <TrendingUp className="h-5 w-5 text-[#4b3621]" />
                Recent Orders
              </h2>
              <Link href="/orders" className="text-xs font-semibold text-[#4b3621] hover:underline">View All</Link>
            </div>
            <div className="space-y-2">
              {profile.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="flex items-center justify-between rounded-2xl border border-[#e8e4dd] bg-[#f6f3ee] p-3.5 transition hover:border-[#4b3621]/40"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-[#4b3621]">{order.orderNumber}</span>
                    <p className="mt-0.5 text-[11px] text-[#7a7065]">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_COLORS[order.status] || STATUS_COLORS.pending}`}>
                      {order.status}
                    </span>
                    <span className="text-sm font-bold text-[#33210d]">{formatPrice(order.totalAmount)}</span>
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
