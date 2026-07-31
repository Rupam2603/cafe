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
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 py-16 px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center space-y-3">
        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400">
          <Award className="w-4 h-4" />
          <span>AURA ARTISAN CLUB</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100">
          Loyalty Rewards & Member Perks
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm max-w-xl mx-auto">
          Earn 1 point for every ₹1 spent. Redeem 100 points for ₹1 off your next order.
        </p>
      </div>

      {status === 'unauthenticated' && (
        <div className="max-w-xl mx-auto text-center p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow space-y-4">
          <Lock className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">Sign in to view your rewards</h2>
          <p className="text-sm text-stone-500">Create a free account or sign in to start earning loyalty points.</p>
          <Link href="/login" className="inline-block bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition">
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
          <div className="max-w-xl mx-auto p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow space-y-4">
            <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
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
                className="flex-1 px-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <span className="flex items-center font-bold text-amber-600 dark:text-amber-400 text-sm whitespace-nowrap">
                = ₹{Math.floor((parseInt(redeemInput) || 0) / 100)}
              </span>
            </div>
            {redeemMsg && (
              <p className="text-xs text-stone-600 dark:text-stone-400">{redeemMsg}</p>
            )}
            <p className="text-xs text-stone-400">100 points = ₹1 discount. Redeem your points at checkout!</p>
          </div>

          {/* Points History */}
          {data?.history && data.history.length > 0 && (
            <div className="max-w-xl mx-auto p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow space-y-4">
              <h2 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                Points History
              </h2>
              <div className="space-y-2">
                {data.history.slice(0, 8).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between py-2 border-b border-stone-100 dark:border-stone-800">
                    <div>
                      <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">{entry.description}</p>
                      <p className="text-[11px] text-stone-400">{new Date(entry.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <span className={`text-sm font-extrabold font-mono ${entry.type === 'earned' ? 'text-emerald-500' : 'text-red-400'}`}>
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
      <div className="max-w-5xl mx-auto space-y-6">
        <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 text-center">
          Redeemable Member Rewards
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TIER_REWARD_THRESHOLDS.map((reward, i) => {
            const canRedeem = (data?.balance || 0) >= reward.pts;
            return (
              <div
                key={i}
                className={`p-6 rounded-3xl bg-white dark:bg-stone-900 border shadow-sm space-y-4 transition ${canRedeem ? 'border-amber-500/40 shadow-amber-500/10' : 'border-stone-200 dark:border-stone-800'}`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${canRedeem ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                    {reward.pts} PTS
                  </span>
                  {canRedeem ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Gift className="w-5 h-5 text-amber-500" />}
                </div>
                <h3 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100">{reward.title}</h3>
                <p className="text-xs text-stone-600 dark:text-stone-400">{reward.desc}</p>
                {status === 'authenticated' && (
                  <button
                    disabled={!canRedeem}
                    className={`w-full font-bold text-xs py-2.5 rounded-xl transition ${canRedeem ? 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white shadow-lg shadow-amber-600/20' : 'bg-stone-100 dark:bg-stone-800 text-stone-400 cursor-not-allowed'}`}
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
