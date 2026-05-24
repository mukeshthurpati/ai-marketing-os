'use client';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Plus, Video, TrendingUp, Zap, ArrowRight,
  Clock, CheckCircle, AlertCircle, RefreshCcw,
  BarChart2, Calendar, Users,
} from 'lucide-react';
import { GlassCard } from '../../../components/ui/glass-card';
import { CreditBadge, CreditStatusBar } from '../../../components/ui/credit-badge';
import { useAuthStore } from '../../../store/auth.store';
import { useCredits } from '../../../hooks/use-credits';
import api from '../../../lib/api';
import { formatRelativeTime, getJobStatusColor, cn } from '../../../lib/utils';
import type { VideoProject } from '../../../types';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

function StatCard({ label, value, icon: Icon, trend, color }: {
  label: string; value: string | number; icon: React.ElementType;
  trend?: string; color?: string;
}) {
  return (
    <GlassCard animate hover glowColor="purple">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <motion.p
            className="mt-1 text-2xl font-bold tracking-tight text-foreground"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {value}
          </motion.p>
          {trend && <p className="mt-1 text-xs text-green-400">{trend}</p>}
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', color ?? 'bg-indigo-500/15')}>
          <Icon className={cn('h-5 w-5', color ? 'text-white' : 'text-indigo-400')} />
        </div>
      </div>
    </GlassCard>
  );
}

function RecentProjectCard({ project }: { project: VideoProject }) {
  const latestJob = project.jobs?.[0];
  const statusColor = getJobStatusColor(latestJob?.status ?? project.status);

  return (
    <Link href={`/projects/${project.id}`}>
      <motion.div
        className="group flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.05] hover:border-white/10"
        whileHover={{ x: 2 }}
      >
        {/* Thumbnail */}
        <div className="relative h-16 w-28 flex-shrink-0 overflow-hidden rounded-lg bg-white/5">
          {latestJob?.outputUrl || latestJob?.thumbnailUrl ? (
            <video
              src={latestJob.outputUrl ?? undefined}
              className="h-full w-full object-cover"
              muted
              playsInline
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Video className="h-6 w-6 text-muted-foreground/30" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="truncate font-medium text-foreground">{project.title}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className={cn('text-xs font-medium capitalize', statusColor)}>
              {project.status.toLowerCase().replace(/_/g, ' ')}
            </span>
            <span className="text-muted-foreground/30">·</span>
            <span className="text-xs text-muted-foreground">{formatRelativeTime(project.updatedAt)}</span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span>{project.type.replace(/_/g, ' ')}</span>
            <span>{project.language.toUpperCase()}</span>
            <span>{project.aspectRatio}</span>
          </div>
        </div>

        <ArrowRight className="h-4 w-4 text-muted-foreground/30 transition-transform group-hover:translate-x-1" />
      </motion.div>
    </Link>
  );
}

export default function DashboardPage() {
  const { user, currentTenant } = useAuthStore();
  const { available, isLow, isEmpty } = useCredits();

  const { data: usageData } = useQuery({
    queryKey: ['tenant', 'usage'],
    queryFn: () => api.tenants.usage() as any,
  });

  const { data: projectsData } = useQuery({
    queryKey: ['projects', 'recent'],
    queryFn: () => api.projects.list({ page: 1, limit: 5 }) as any,
    staleTime: 15000,
  });

  const usage = (usageData as any)?.data;
  const recentProjects: VideoProject[] = (projectsData as any)?.data?.projects ?? [];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {greeting()},{' '}
              <span className="gradient-text">{user?.profile?.firstName ?? 'Creator'}</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {currentTenant?.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <Link href="/create">
            <motion.button
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="h-4 w-4" />
              Create
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Credit warning */}
      {(isLow || isEmpty) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="h-4 w-4 text-yellow-400 flex-shrink-0" />
            <span className="text-sm text-yellow-300">
              {isEmpty
                ? 'You have no credits left. Upgrade to continue creating.'
                : `Only ${available} credits remaining. Consider upgrading.`}
            </span>
          </div>
          <Link href="/billing">
            <button className="rounded-lg bg-yellow-500/20 px-3 py-1.5 text-xs font-semibold text-yellow-300 hover:bg-yellow-500/30 transition-colors">
              Upgrade
            </button>
          </Link>
        </motion.div>
      )}

      {/* Stats grid */}
      <motion.div
        className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item}>
          <StatCard
            label="Available Credits"
            value={available.toLocaleString()}
            icon={Zap}
            color="bg-indigo-500/15"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            label="Total Projects"
            value={usage?.projects ?? 0}
            icon={Video}
            trend="+3 this week"
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            label="Videos Generated"
            value={usage?.jobs ?? 0}
            icon={TrendingUp}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatCard
            label="Team Members"
            value={usage?.members ?? 1}
            icon={Users}
          />
        </motion.div>
      </motion.div>

      {/* Content grid */}
      <motion.div
        className="grid gap-6 lg:grid-cols-3"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Recent projects */}
        <motion.div className="lg:col-span-2" variants={item}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Recent Projects</h2>
            <Link href="/projects" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
              View all →
            </Link>
          </div>

          {recentProjects.length > 0 ? (
            <div className="space-y-2">
              {recentProjects.map((project) => (
                <RecentProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <GlassCard className="flex flex-col items-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10">
                <Video className="h-8 w-8 text-indigo-400" />
              </div>
              <p className="font-medium text-foreground">No projects yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Create your first AI video in seconds</p>
              <Link href="/create" className="mt-4">
                <motion.button
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="h-4 w-4" />
                  Start Creating
                </motion.button>
              </Link>
            </GlassCard>
          )}
        </motion.div>

        {/* Right panel */}
        <motion.div className="space-y-6" variants={item}>
          {/* Credits */}
          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Credit Usage</h3>
              <Link href="/billing" className="text-xs text-indigo-400 hover:text-indigo-300">
                Manage →
              </Link>
            </div>
            <CreditStatusBar />
          </GlassCard>

          {/* Quick actions */}
          <GlassCard>
            <h3 className="mb-3 text-sm font-semibold text-foreground">Quick Create</h3>
            <div className="space-y-2">
              {[
                { label: 'Avatar Video', href: '/studio/avatar', icon: '👤', cost: '10 credits' },
                { label: 'Short Reel', href: '/studio/reels', icon: '📱', cost: '15 credits' },
                { label: 'Voiceover', href: '/studio/voiceover', icon: '🎙️', cost: '5 credits' },
                { label: 'Thumbnail', href: '/studio/thumbnails', icon: '🖼️', cost: '3 credits' },
              ].map((action) => (
                <Link key={action.href} href={action.href}>
                  <motion.div
                    className="flex items-center justify-between rounded-lg p-2.5 hover:bg-white/5 transition-colors cursor-pointer"
                    whileHover={{ x: 2 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{action.icon}</span>
                      <span className="text-sm font-medium text-foreground">{action.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{action.cost}</span>
                  </motion.div>
                </Link>
              ))}
            </div>
          </GlassCard>

          {/* Upcoming scheduled posts */}
          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Upcoming Posts</h3>
              <Link href="/calendar" className="text-xs text-indigo-400 hover:text-indigo-300">
                Calendar →
              </Link>
            </div>
            <div className="flex flex-col items-center py-6 text-center">
              <Calendar className="h-8 w-8 text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground">No posts scheduled</p>
              <Link href="/calendar" className="mt-2 text-xs text-indigo-400 hover:underline">
                Plan your content →
              </Link>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}
