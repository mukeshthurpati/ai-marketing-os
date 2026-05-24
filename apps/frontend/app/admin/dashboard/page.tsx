'use client';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  Users, Building2, Zap, DollarSign, TrendingUp,
  Server, AlertCircle, CheckCircle, RefreshCcw, Video,
  ArrowUpRight, Activity,
} from 'lucide-react';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { formatRelativeTime, cn } from '../../../lib/utils';

function AdminStatCard({ label, value, sub, icon: Icon, color, change }: {
  label: string; value: string | number; sub?: string; icon: React.ElementType; color: string; change?: number;
}) {
  return (
    <GlassCard>
      <div className="flex items-start justify-between mb-3">
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        {change !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs', change >= 0 ? 'text-green-400' : 'text-red-400')}>
            <ArrowUpRight className={cn('h-3.5 w-3.5', change < 0 && 'rotate-180')} />
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
      {sub && <div className="text-xs text-muted-foreground/60 mt-0.5">{sub}</div>}
    </GlassCard>
  );
}

export default function AdminDashboard() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => api.admin.dashboard() as any,
    staleTime: 30000,
  });

  const { data: logsData } = useQuery({
    queryKey: ['admin', 'logs'],
    queryFn: () => api.admin.logs({ limit: 10 }) as any,
    staleTime: 30000,
  });

  const stats = (data as any)?.data ?? {};
  const logs: any[] = (logsData as any)?.data?.logs ?? [];

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="min-h-full p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Admin Overview</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Platform-wide metrics and health</p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-all"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Stats grid */}
      <motion.div
        className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item}>
          <AdminStatCard label="Total Tenants" value={stats.totalTenants ?? 0} sub={`${stats.activeTenants ?? 0} active`} icon={Building2} color="bg-blue-500" change={stats.tenantsChange} />
        </motion.div>
        <motion.div variants={item}>
          <AdminStatCard label="Total Users" value={stats.totalUsers ?? 0} sub={`${stats.newUsersToday ?? 0} today`} icon={Users} color="bg-green-500" change={stats.usersChange} />
        </motion.div>
        <motion.div variants={item}>
          <AdminStatCard label="Videos Generated" value={stats.totalVideos ?? 0} sub="all time" icon={Video} color="bg-indigo-500" change={stats.videosChange} />
        </motion.div>
        <motion.div variants={item}>
          <AdminStatCard label="Revenue (MRR)" value={stats.mrr ? `₹${(stats.mrr / 100).toLocaleString()}` : '₹0'} sub="monthly recurring" icon={DollarSign} color="bg-purple-500" change={stats.mrrChange} />
        </motion.div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* AI Provider health */}
        <GlassCard>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Activity className="h-4 w-4 text-indigo-400" />
            AI Provider Health
          </h3>
          <div className="space-y-3">
            {(stats.providerHealth ?? [
              { name: 'Mock Provider', status: 'HEALTHY', latency: 200 },
              { name: 'HeyGen', status: 'UNCONFIGURED', latency: 0 },
              { name: 'ElevenLabs', status: 'UNCONFIGURED', latency: 0 },
              { name: 'OpenAI', status: 'UNCONFIGURED', latency: 0 },
            ]).map((p: any) => (
              <div key={p.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {p.status === 'HEALTHY' ? (
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                  ) : p.status === 'DEGRADED' ? (
                    <div className="h-2 w-2 rounded-full bg-yellow-400" />
                  ) : (
                    <div className="h-2 w-2 rounded-full bg-gray-600" />
                  )}
                  <span className="text-xs text-foreground">{p.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {p.latency > 0 && (
                    <span className="text-[10px] text-muted-foreground">{p.latency}ms</span>
                  )}
                  <span className={cn('text-[10px] font-medium', {
                    'text-green-400': p.status === 'HEALTHY',
                    'text-yellow-400': p.status === 'DEGRADED',
                    'text-muted-foreground': p.status === 'UNCONFIGURED',
                    'text-red-400': p.status === 'DOWN',
                  })}>
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Queue stats */}
        <GlassCard>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Server className="h-4 w-4 text-indigo-400" />
            Queue Status
          </h3>
          <div className="space-y-3">
            {(stats.queues ?? [
              { name: 'video-generation', waiting: 0, active: 0, completed: 0, failed: 0 },
              { name: 'social-publish', waiting: 0, active: 0, completed: 0, failed: 0 },
              { name: 'email', waiting: 0, active: 0, completed: 0, failed: 0 },
            ]).map((q: any) => (
              <div key={q.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-foreground capitalize">{q.name.replace(/-/g, ' ')}</span>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span className="text-yellow-400">{q.waiting}W</span>
                    <span className="text-blue-400">{q.active}A</span>
                    <span className="text-red-400">{q.failed}F</span>
                  </div>
                </div>
                <div className="h-1 rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-500" style={{ width: `${Math.min((q.active / 5) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Recent activity */}
        <GlassCard>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <TrendingUp className="h-4 w-4 text-indigo-400" />
            Recent Activity
          </h3>
          {logs.length > 0 ? (
            <div className="space-y-2.5">
              {logs.slice(0, 6).map((log, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className={cn(
                    'mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-[10px]',
                    log.level === 'ERROR' ? 'bg-red-500/20 text-red-400' : 'bg-indigo-500/20 text-indigo-400',
                  )}>
                    {log.level === 'ERROR' ? '!' : '·'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-foreground truncate">{log.message}</p>
                    <p className="text-[10px] text-muted-foreground">{formatRelativeTime(log.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-6">No recent activity</p>
          )}
        </GlassCard>
      </div>

      {/* Tenants table */}
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Tenants</h2>
          <a href="/admin/tenants" className="text-xs text-indigo-400 hover:text-indigo-300">View all →</a>
        </div>
        <GlassCard className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Tenant', 'Plan', 'Users', 'Videos', 'Credits', 'Status', 'Created'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(stats.recentTenants ?? []).map((tenant: any) => (
                  <tr key={tenant.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-foreground">{tenant.name}</div>
                      <div className="text-[10px] text-muted-foreground">{tenant.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{tenant.planTier?.toLowerCase().replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{tenant._count?.members ?? 0}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{tenant._count?.videoProjects ?? 0}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{tenant.creditBalance?.available ?? 0}</td>
                    <td className="px-4 py-3">
                      <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', tenant.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400')}>
                        {tenant.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[10px] text-muted-foreground">{formatRelativeTime(tenant.createdAt)}</td>
                  </tr>
                ))}
                {!(stats.recentTenants?.length) && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No tenants yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
