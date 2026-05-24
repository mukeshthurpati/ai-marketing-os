'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart2, TrendingUp, Video, Zap, Users,
  ArrowUpRight, ArrowDownRight, Calendar, RefreshCcw,
} from 'lucide-react';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { cn } from '../../../lib/utils';

const PERIODS = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
];

function StatCard({ label, value, change, icon: Icon, color }: {
  label: string; value: string | number; change?: number; icon: React.ElementType; color: string;
}) {
  const isPositive = (change ?? 0) >= 0;
  return (
    <GlassCard>
      <div className="flex items-start justify-between mb-3">
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        {change !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs font-medium', isPositive ? 'text-green-400' : 'text-red-400')}>
            {isPositive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </GlassCard>
  );
}

function SimpleBarChart({ data, label }: { data: { date: string; value: number }[]; label: string }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div>
      <div className="mb-3 text-xs font-medium text-muted-foreground">{label}</div>
      <div className="flex items-end gap-1 h-32">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <motion.div
              className="w-full rounded-t bg-gradient-to-t from-indigo-600 to-purple-500 min-h-[2px]"
              style={{ height: `${(d.value / max) * 100}%` }}
              initial={{ height: 0 }}
              animate={{ height: `${(d.value / max) * 100}%` }}
              transition={{ delay: i * 0.03, duration: 0.4 }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground/60">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('30d');

  const { data: overviewData, isLoading, refetch } = useQuery({
    queryKey: ['analytics', 'overview', period],
    queryFn: () => api.analytics.overview({ period }) as any,
    staleTime: 60000,
  });

  const { data: videoData } = useQuery({
    queryKey: ['analytics', 'videos', period],
    queryFn: () => api.analytics.videos({ period }) as any,
    staleTime: 60000,
  });

  const overview = (overviewData as any)?.data ?? {};
  const videos = (videoData as any)?.data ?? {};

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track your content performance and credit usage</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                  period === p.id ? 'bg-indigo-600 text-white' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-all"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <motion.div
        className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <StatCard
          label="Videos Generated"
          value={overview.totalVideos ?? 0}
          change={overview.videosChange}
          icon={Video}
          color="bg-indigo-500"
        />
        <StatCard
          label="Credits Used"
          value={(overview.creditsUsed ?? 0).toLocaleString()}
          change={overview.creditsChange}
          icon={Zap}
          color="bg-purple-500"
        />
        <StatCard
          label="Projects Created"
          value={overview.totalProjects ?? 0}
          change={overview.projectsChange}
          icon={BarChart2}
          color="bg-blue-500"
        />
        <StatCard
          label="Team Activity"
          value={overview.activeUsers ?? 1}
          change={overview.activityChange}
          icon={Users}
          color="bg-teal-500"
        />
      </motion.div>

      {/* Charts */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h3 className="mb-5 text-sm font-semibold text-foreground">Videos Generated Over Time</h3>
          {overview.videosTimeline?.length > 0 ? (
            <SimpleBarChart data={overview.videosTimeline} label="Videos per day" />
          ) : (
            <div className="flex h-32 items-center justify-center">
              <p className="text-sm text-muted-foreground">No data for this period</p>
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <h3 className="mb-5 text-sm font-semibold text-foreground">Credit Usage Over Time</h3>
          {overview.creditsTimeline?.length > 0 ? (
            <SimpleBarChart data={overview.creditsTimeline} label="Credits used per day" />
          ) : (
            <div className="flex h-32 items-center justify-center">
              <p className="text-sm text-muted-foreground">No data for this period</p>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Content breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* By type */}
        <GlassCard>
          <h3 className="mb-4 text-sm font-semibold text-foreground">Content by Type</h3>
          {(overview.byType ?? []).length > 0 ? (
            <div className="space-y-3">
              {(overview.byType ?? []).map((item: any) => (
                <div key={item.type} className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground w-28 truncate capitalize">
                    {item.type.toLowerCase().replace(/_/g, ' ')}
                  </div>
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground w-12 text-right">{item.count}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center">
              <p className="text-sm text-muted-foreground">No data yet. Create some projects!</p>
            </div>
          )}
        </GlassCard>

        {/* By language */}
        <GlassCard>
          <h3 className="mb-4 text-sm font-semibold text-foreground">Content by Language</h3>
          {(overview.byLanguage ?? []).length > 0 ? (
            <div className="space-y-3">
              {(overview.byLanguage ?? []).map((item: any) => (
                <div key={item.language} className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground w-16 truncate uppercase">
                    {item.language}
                  </div>
                  <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 to-pink-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground w-12 text-right">{item.count}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center">
              <p className="text-sm text-muted-foreground">No language data yet</p>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
