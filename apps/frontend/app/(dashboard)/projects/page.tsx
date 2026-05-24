'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  Plus, Video, Search, Filter, SortDesc,
  Clock, CheckCircle, AlertCircle, Loader2,
  RefreshCcw, MoreVertical, Trash2, Edit3, Download,
} from 'lucide-react';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { formatRelativeTime, getJobStatusColor, cn } from '../../../lib/utils';
import type { VideoProject } from '../../../types';

const STATUS_FILTERS = [
  { id: '', label: 'All' },
  { id: 'DRAFT', label: 'Draft' },
  { id: 'PROCESSING', label: 'Processing' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'FAILED', label: 'Failed' },
];

function ProjectCard({ project }: { project: VideoProject }) {
  const latestJob = project.jobs?.[0];
  const statusColor = getJobStatusColor(latestJob?.status ?? project.status);

  const StatusIcon = () => {
    const s = latestJob?.status ?? project.status;
    if (s === 'COMPLETED') return <CheckCircle className="h-3.5 w-3.5" />;
    if (s === 'PROCESSING' || s === 'QUEUED') return <RefreshCcw className="h-3.5 w-3.5 animate-spin" />;
    if (s === 'FAILED') return <AlertCircle className="h-3.5 w-3.5" />;
    return <Clock className="h-3.5 w-3.5" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative"
    >
      <Link href={`/projects/${project.id}`}>
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10 hover:bg-white/[0.04]">
          {/* Thumbnail */}
          <div className="relative aspect-video w-full bg-white/5">
            {latestJob?.outputUrl ? (
              <video
                src={latestJob.outputUrl}
                className="h-full w-full object-cover"
                muted
                playsInline
              />
            ) : latestJob?.thumbnailUrl ? (
              <img src={latestJob.thumbnailUrl} alt={project.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Video className="h-10 w-10 text-muted-foreground/20" />
              </div>
            )}

            {/* Status badge overlay */}
            <div className="absolute bottom-2 left-2">
              <div className={cn('flex items-center gap-1.5 rounded-full border bg-background/80 px-2 py-1 text-xs font-medium backdrop-blur-sm', statusColor, 'border-current/20')}>
                <StatusIcon />
                <span className="capitalize">{(latestJob?.status ?? project.status).toLowerCase().replace(/_/g, ' ')}</span>
              </div>
            </div>

            {/* Aspect ratio badge */}
            <div className="absolute top-2 right-2">
              <div className="rounded bg-background/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
                {project.aspectRatio}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <h3 className="truncate font-semibold text-foreground text-sm">{project.title}</h3>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded bg-white/5 px-2 py-0.5">{project.type.replace(/_/g, ' ')}</span>
              <span>{project.language.toUpperCase()}</span>
              <span className="ml-auto">{formatRelativeTime(project.updatedAt)}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Actions dropdown placeholder */}
      <button className="absolute right-3 top-3 hidden rounded-lg bg-background/70 p-1.5 text-muted-foreground backdrop-blur-sm transition-all group-hover:flex hover:text-foreground">
        <MoreVertical className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['projects', { search, statusFilter, page }],
    queryFn: () => api.projects.list({ page, limit: 12, search, status: statusFilter }) as any,
    staleTime: 10000,
  });

  const projects: VideoProject[] = (data as any)?.data?.projects ?? [];
  const total: number = (data as any)?.data?.total ?? 0;
  const totalPages = Math.ceil(total / 12);

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} total projects</p>
        </div>
        <Link href="/create">
          <motion.button
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="h-4 w-4" />
            New Project
          </motion.button>
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => { setStatusFilter(f.id); setPage(1); }}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                statusFilter === f.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground hover:bg-white/5',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-white/5 bg-white/[0.02]">
              <div className="aspect-video bg-white/5 rounded-t-2xl" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-white/5 rounded w-3/4" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : projects.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground disabled:opacity-40 transition-all"
              >
                Previous
              </button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground disabled:opacity-40 transition-all"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <GlassCard className="flex flex-col items-center py-16">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-500/10">
            <Video className="h-10 w-10 text-indigo-400" />
          </div>
          <p className="text-lg font-semibold text-foreground">
            {search || statusFilter ? 'No projects found' : 'No projects yet'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || statusFilter
              ? 'Try adjusting your filters'
              : 'Create your first AI video project to get started'}
          </p>
          {!search && !statusFilter && (
            <Link href="/create" className="mt-6">
              <motion.button
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="h-4 w-4" />
                Create First Project
              </motion.button>
            </Link>
          )}
        </GlassCard>
      )}
    </div>
  );
}
