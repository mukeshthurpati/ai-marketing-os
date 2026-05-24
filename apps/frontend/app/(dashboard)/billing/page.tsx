'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Zap, CreditCard, Check, Crown, ArrowRight,
  TrendingUp, Clock, Loader2, AlertCircle, Receipt,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import { CreditStatusBar } from '../../../components/ui/credit-badge';
import { useCredits } from '../../../hooks/use-credits';
import api from '../../../lib/api';
import { cn, formatRelativeTime } from '../../../lib/utils';
import type { Plan, CreditTransaction } from '../../../types';

const PLAN_COLORS: Record<string, string> = {
  FREE_TRIAL: 'from-gray-500 to-gray-600',
  STARTER: 'from-blue-500 to-blue-600',
  CREATOR: 'from-indigo-500 to-purple-600',
  BUSINESS: 'from-purple-500 to-pink-600',
  AGENCY: 'from-orange-500 to-red-500',
  ENTERPRISE: 'from-yellow-500 to-orange-500',
};

const PLAN_ICONS: Record<string, string> = {
  FREE_TRIAL: '🚀',
  STARTER: '⭐',
  CREATOR: '✨',
  BUSINESS: '💼',
  AGENCY: '🏢',
  ENTERPRISE: '👑',
};

function PlanCard({
  plan, isCurrent, onUpgrade, isLoading,
}: {
  plan: Plan; isCurrent: boolean; onUpgrade: (plan: Plan) => void; isLoading: boolean;
}) {
  const gradient = PLAN_COLORS[plan.tier] ?? 'from-indigo-500 to-purple-600';
  const isPopular = plan.tier === 'CREATOR';

  return (
    <motion.div
      className={cn(
        'relative rounded-2xl border p-5 transition-all',
        isCurrent ? 'border-indigo-500/40 bg-indigo-500/5' : 'border-white/5 bg-white/[0.02] hover:border-white/10',
        isPopular && !isCurrent && 'border-purple-500/30',
      )}
      whileHover={{ y: -2 }}
    >
      {isPopular && !isCurrent && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1 text-[10px] font-bold text-white">
            POPULAR
          </span>
        </div>
      )}

      {isCurrent && (
        <div className="absolute -top-3 left-4">
          <span className="rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold text-white">
            CURRENT PLAN
          </span>
        </div>
      )}

      <div className="mb-4 flex items-center gap-3">
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-lg', gradient)}>
          {PLAN_ICONS[plan.tier]}
        </div>
        <div>
          <div className="font-semibold text-foreground text-sm">{plan.name}</div>
          {plan.priceMonthlyINR != null && (
            <div className="text-xs text-muted-foreground">
              {plan.priceMonthlyINR === 0 ? 'Free' : `₹${plan.priceMonthlyINR.toLocaleString()}/mo`}
            </div>
          )}
        </div>
      </div>

      <div className="mb-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Zap className="h-3 w-3 text-indigo-400 flex-shrink-0" />
          <span>{plan.monthlyCredits.toLocaleString()} credits/month</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Check className="h-3 w-3 text-green-400 flex-shrink-0" />
          <span>Up to {plan.maxTeamMembers} team members</span>
        </div>
        {plan.hasCustomAvatars && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-3 w-3 text-green-400 flex-shrink-0" />
            <span>Custom avatars</span>
          </div>
        )}
        {plan.hasBulkGeneration && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-3 w-3 text-green-400 flex-shrink-0" />
            <span>Bulk generation</span>
          </div>
        )}
        {plan.hasAPIAccess && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-3 w-3 text-green-400 flex-shrink-0" />
            <span>API access</span>
          </div>
        )}
        {!plan.hasWatermark && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-3 w-3 text-green-400 flex-shrink-0" />
            <span>No watermark</span>
          </div>
        )}
      </div>

      {!isCurrent && plan.tier !== 'FREE_TRIAL' && (
        <button
          onClick={() => onUpgrade(plan)}
          disabled={isLoading}
          className={cn(
            'flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-white transition-all',
            `bg-gradient-to-r ${gradient}`,
            'hover:opacity-90 disabled:opacity-50',
          )}
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowRight className="h-3.5 w-3.5" />}
          Upgrade
        </button>
      )}

      {isCurrent && (
        <div className="flex items-center gap-1.5 text-xs text-indigo-400">
          <Check className="h-3.5 w-3.5" />
          Active plan
        </div>
      )}
    </motion.div>
  );
}

export default function BillingPage() {
  const { available, total, usagePercent } = useCredits();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const { data: plansData } = useQuery({
    queryKey: ['plans'],
    queryFn: () => api.plans.list() as any,
    staleTime: 300000,
  });

  const { data: subData } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.subscription.current() as any,
    staleTime: 60000,
  });

  const { data: txData } = useQuery({
    queryKey: ['credit-transactions'],
    queryFn: () => api.credits.transactions({ limit: 10 }) as any,
    staleTime: 30000,
  });

  const plans: Plan[] = (plansData as any)?.data ?? [];
  const currentTier = (subData as any)?.data?.plan?.tier ?? 'FREE_TRIAL';
  const transactions: CreditTransaction[] = (txData as any)?.data?.transactions ?? [];

  const handleUpgrade = async (plan: Plan) => {
    setIsUpgrading(true);
    try {
      const orderRes: any = await api.payments.createOrder({ planId: plan.id, billingCycle });
      const order = orderRes?.data ?? orderRes;

      if (typeof window !== 'undefined' && (window as any).Razorpay) {
        const rzp = new (window as any).Razorpay({
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          order_id: order.razorpayOrderId,
          amount: order.amount,
          currency: 'INR',
          name: 'AI Marketing OS',
          description: `${plan.name} Plan`,
          handler: async (response: any) => {
            try {
              await api.payments.verify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                orderId: order.id,
              });
              toast.success(`Upgraded to ${plan.name}!`);
            } catch {
              toast.error('Payment verification failed. Contact support.');
            }
          },
          prefill: { email: '' },
          theme: { color: '#6366f1' },
        });
        rzp.open();
      } else {
        toast.error('Payment gateway not available. Please try again.');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to initiate payment');
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Billing & Credits</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your subscription and credit usage</p>
        </div>

        {/* Credit overview */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <GlassCard>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15">
                <Zap className="h-4 w-4 text-indigo-400" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Available Credits</span>
            </div>
            <div className="text-3xl font-bold text-foreground">{available.toLocaleString()}</div>
            <div className="mt-1 text-xs text-muted-foreground">of {total.toLocaleString()} total</div>
            <div className="mt-3">
              <CreditStatusBar />
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/15">
                <TrendingUp className="h-4 w-4 text-green-400" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Current Plan</span>
            </div>
            <div className="text-2xl font-bold text-foreground capitalize">{currentTier.replace(/_/g, ' ').toLowerCase()}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {(subData as any)?.data?.currentPeriodEnd
                ? `Renews ${formatRelativeTime((subData as any).data.currentPeriodEnd)}`
                : 'No active subscription'}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/15">
                <Crown className="h-4 w-4 text-purple-400" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">Usage This Month</span>
            </div>
            <div className="text-3xl font-bold text-foreground">{usagePercent}%</div>
            <div className="mt-1 text-xs text-muted-foreground">credits consumed</div>
          </GlassCard>
        </div>

        {/* Plans */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Upgrade Plan</h2>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5">
              {(['monthly', 'yearly'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setBillingCycle(c)}
                  className={cn(
                    'rounded-md px-3 py-1 text-xs font-medium transition-all capitalize',
                    billingCycle === c ? 'bg-indigo-600 text-white' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {c}
                  {c === 'yearly' && <span className="ml-1 text-[9px] text-green-400">-20%</span>}
                </button>
              ))}
            </div>
          </div>

          {plans.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isCurrent={plan.tier === currentTier}
                  onUpgrade={handleUpgrade}
                  isLoading={isUpgrading}
                />
              ))}
            </div>
          ) : (
            <GlassCard className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </GlassCard>
          )}
        </div>

        {/* Transaction history */}
        <div>
          <h2 className="mb-4 text-sm font-semibold text-foreground">Credit History</h2>
          <GlassCard className="p-0 overflow-hidden">
            {transactions.length > 0 ? (
              <div className="divide-y divide-white/5">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-lg text-xs',
                        tx.amount > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400',
                      )}>
                        {tx.amount > 0 ? '+' : ''}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{tx.description}</div>
                        <div className="text-xs text-muted-foreground">{formatRelativeTime(tx.createdAt)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn('text-sm font-semibold', tx.amount > 0 ? 'text-green-400' : 'text-red-400')}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount}
                      </div>
                      <div className="text-xs text-muted-foreground">{tx.balanceAfter} remaining</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-10 text-center">
                <Receipt className="h-8 w-8 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">No transactions yet</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
