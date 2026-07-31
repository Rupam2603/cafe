'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Award, Gift, Star, Zap, CheckCircle2, QrCode, TrendingUp, RefreshCw, Lock } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';

interface LoyaltyData {
  balance: number;
  earned: number;
  redeemed: number;
  tier: string;
  nextTier: { nextTier: string; pointsNeeded: number } | null;
  history: { id: string; points: number; type: string; description: string; createdAt: string }[];
}

const TIER_COLORS: Record<string, { bg: string; text: string; border: string; badge: string }> = {
  Bronze: { bg: 'from-amber-800 via-amber-900 to-stone-900', text: 'text-amber-400', border: 'border-amber-800/50', badge: 'bg-amber-800/30 text-amber-400' },
  Silver: { bg: 'from-slate-600 via-slate-700 to-stone-900', text: 'text-slate-300', border: 'border-slate-600/50', badge: 'bg-slate-600/30 text-slate-300' },
  Gold: { bg: 'from-stone-950 via-amber-950 to-stone-900', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'bg-amber-500/20 text-amber-400' },
  Platinum: { bg: 'from-violet-950 via-stone-900 to-stone-950', text: 'text-violet-300', border: 'border-violet-500/40', badge: 'bg-violet-500/20 text-violet-300' },
};

export default function LoyaltyPage() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<LoyaltyData | null>(null);
  const [loading, setLoading] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');
  const [redeemMsg, setRedeemMsg] = useState('');

  const fetchLoyalty = async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    try {
      const res = await fetch('/api/loyalty');
      if (res.ok) setData(await res.json());
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'authenticated') fetchLoyalty();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const tier = data?.tier || 'Bronze';
  const colors = TIER_COLORS[tier] || TIER_COLORS.Gold;
  const nextTierPointsNeeded = data?.nextTier?.pointsNeeded ?? 0;
  const nextTierName = data?.nextTier?.nextTier ?? null;
  const progressToNextTier = nextTierName
    ? Math.min(100, Math.round(((data?.earned || 0) - (data?.earned || 0 - nextTierPointsNeeded)) / (nextTierPointsNeeded + 1) * 100))
    : 100;

  const TIER_REWARD_THRESHOLDS = [
    { pts: 250, title: 'Free Artisanal Beverage', desc: 'Any regular espresso, matcha latte, or cold brew.' },
    { pts: 500, title: 'Free French Pastry', desc: 'Almond croissant, pain au chocolat, or tart.' },
    { pts: 1000, title: '250g Whole Bean Bag', desc: 'Single-origin Ethiopian Yirgacheffe coffee beans.' },
    { pts: 2500, title: 'Private Cupping Session', desc: 'Exclusive coffee tasting for 2 with our head roaster.' },
  ];

  return (
    <div className="min-h-screen space-y-12 bg-[#fcf9f4] px-4 py-16 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-4xl space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#4b3621]/30 bg-[#efe0cd] px-4 py-1.5 text-xs font-semibold text-[#4b3621]">
          <Award className="h-4 w-4" />
          <span>AURA ARTISAN CLUB</span>
        </div>
        <h1 className="aura-display text-4xl font-bold text-[#33210d] sm:text-5xl">
          Loyalty Rewards & Member Perks
        </h1>
        <p className="mx-auto max-w-xl text-sm text-[#4e453d]">
          Earn 1 point for every ₹1 spent. Redeem 100 points for ₹1 off your next order.
        </p>
      </div>

      {status === 'unauthenticated' && (
        <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-8 text-center shadow">
          <Lock className="mx-auto h-10 w-10 text-[#4b3621]" />
          <h2 className="aura-display text-xl font-bold text-[#33210d]">Sign in to view your rewards</h2>
          <p className="text-sm text-[#4e453d]">Create a free account or sign in to start earning loyalty points.</p>
          <Link href="/login" className="inline-block rounded-xl bg-[#4b3621] px-6 py-3 text-sm font-bold text-[#efe0cd] transition hover:bg-[#33210d]">
            Sign In / Register
          </Link>
        </div>
      )}

      {status === 'authenticated' && (
        <>
          {/* Member Card */}
          <div className="max-w-xl mx-auto">
            <div className={`p-8 rounded-3xl bg-gradient-to-tr ${colors.bg} text-amber-100 border ${colors.border} shadow-2xl space-y-6 relative overflow-hidden`}>
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/2" />

              <div className="flex justify-between items-start relative">
                <div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${colors.text}`}>MEMBER TIER</span>
                  <h2 className="font-serif text-2xl font-bold text-white">{tier} Member</h2>
                  <p className="text-xs text-stone-400 mt-1">{session.user?.name || session.user?.email}</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl ${colors.badge} flex items-center justify-center border ${colors.border}`}>
                  <Star className={`w-6 h-6 fill-current ${colors.text}`} />
                </div>
              </div>

              <div className="space-y-2 relative">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-stone-300">Points Balance</span>
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                  ) : (
                    <span className={`${colors.text} font-mono text-base`}>
                      {(data?.balance || 0).toLocaleString()} PTS
                    </span>
                  )}
                </div>
                {nextTierName && (
                  <>
                    <div className="w-full h-3 rounded-full bg-stone-900 border border-stone-800 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700`}
                        style={{ width: `${Math.min(100, (((data?.earned || 0)) / ((data?.earned || 0) + nextTierPointsNeeded)) * 100)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-stone-400">
                      {nextTierPointsNeeded.toLocaleString()} points to {nextTierName}
                    </p>
                  </>
                )}
                {!nextTierName && (
                  <p className="text-[11px] text-violet-300 font-semibold">🏆 You've reached Platinum — the highest tier!</p>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-stone-400 relative">
                <div className="space-y-0.5">
                  <p>Total Earned: <span className="text-amber-400 font-mono font-bold">{(data?.earned || 0).toLocaleString()} pts</span></p>
                  <p>Total Redeemed: <span className="text-red-400 font-mono font-bold">{(data?.redeemed || 0).toLocaleString()} pts</span></p>
                </div>
                <button
                  onClick={fetchLoyalty}
                  className="flex items-center gap-1 text-amber-300 hover:text-white transition font-semibold"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Redemption Value Calculator */}
          <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow">
            <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
              <Zap className="h-5 w-5 text-[#4b3621]" />
              Points Value Calculator
            </h2>
            <div className="flex gap-3">
              <input
                type="number"
                value={redeemInput}
                onChange={(e) => {
                  setRedeemInput(e.target.value);
                  const pts = parseInt(e.target.value);
                  if (pts > 0 && data) {
                    if (pts > data.balance) {
                      setRedeemMsg(`⚠️ You only have ${data.balance.toLocaleString()} points available.`);
                    } else {
                      setRedeemMsg(`✅ ${pts.toLocaleString()} pts = ₹${Math.floor(pts / 100)} discount at checkout`);
                    }
                  } else {
                    setRedeemMsg('');
                  }
                }}
                placeholder="Enter points to redeem..."
                className="flex-1 rounded-xl border border-[#d2c4ba] bg-[#f6f3ee] px-4 py-2.5 text-sm text-[#33210d] focus:outline-none focus:ring-2 focus:ring-[#4b3621]"
              />
              <span className="flex items-center whitespace-nowrap text-sm font-bold text-[#4b3621]">
                = ₹{Math.floor((parseInt(redeemInput) || 0) / 100)}
              </span>
            </div>
            {redeemMsg && (
              <p className="text-xs text-[#4e453d]">{redeemMsg}</p>
            )}
            <p className="text-xs text-[#7a7065]">100 points = ₹1 discount. Redeem your points at checkout!</p>
          </div>

          {/* Points History */}
          {data?.history && data.history.length > 0 && (
            <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-[#e8e4dd] bg-[#fcf9f4] p-6 shadow">
              <h2 className="aura-display flex items-center gap-2 text-lg font-bold text-[#33210d]">
                <TrendingUp className="h-5 w-5 text-[#4b3621]" />
                Points History
              </h2>
              <div className="space-y-2">
                {data.history.slice(0, 8).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between border-b border-[#e8e4dd] py-2">
                    <div>
                      <p className="text-xs font-semibold text-[#33210d]">{entry.description}</p>
                      <p className="text-[11px] text-[#7a7065]">{new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <span className={`font-mono text-sm font-extrabold ${entry.type === 'earned' ? 'text-emerald-500' : 'text-red-400'}`}>
                      {entry.type === 'earned' ? '+' : '-'}{entry.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Redeemable Rewards Grid — shown to all */}
      <div className="mx-auto max-w-5xl space-y-6">
        <h2 className="aura-display text-center text-2xl font-bold text-[#33210d]">
          Redeemable Member Rewards
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {TIER_REWARD_THRESHOLDS.map((reward, i) => {
            const canRedeem = (data?.balance || 0) >= reward.pts;
            return (
              <div
                key={i}
                className={`space-y-4 rounded-3xl border bg-[#fcf9f4] p-6 shadow-sm transition ${canRedeem ? 'border-[#4b3621]/40 shadow-[rgba(75,54,33,0.08)]' : 'border-[#e8e4dd]'}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${canRedeem ? 'bg-emerald-500/10 text-emerald-600' : 'bg-[#efe0cd] text-[#4b3621]'}`}>
                    {reward.pts} PTS
                  </span>
                  {canRedeem ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Gift className="h-5 w-5 text-[#4b3621]" />}
                </div>
                <h3 className="aura-display text-base font-bold text-[#33210d]">{reward.title}</h3>
                <p className="text-xs text-[#4e453d]">{reward.desc}</p>
                {status === 'authenticated' && (
                  <button
                    disabled={!canRedeem}
                    className={`w-full rounded-xl py-2.5 text-xs font-bold transition ${canRedeem ? 'bg-[#4b3621] text-[#efe0cd] shadow-lg shadow-[rgba(75,54,33,0.25)] hover:bg-[#33210d]' : 'cursor-not-allowed bg-[#f0ede9] text-[#7a7065]'}`}
                  >
                    {canRedeem ? 'Redeem at Checkout' : `Need ${reward.pts - (data?.balance || 0)} more pts`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
