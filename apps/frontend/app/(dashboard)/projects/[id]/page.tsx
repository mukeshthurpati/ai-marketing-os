'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Zap, Play, Download, RefreshCcw, CheckCircle,
  AlertCircle, Clock, Loader2, FileText, Settings2, Share2,
  ChevronRight, Sparkles, Video, Wand2, Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../../components/ui/glass-card';
import api from '../../../../lib/api';
import { formatRelativeTime, getJobStatusColor, cn } from '../../../../lib/utils';
import type { VideoProject, VideoJob } from '../../../../types';

function JobStatusBadge({ status }: { status: string }) {
  const color = getJobStatusColor(status);
  const Icon = status === 'COMPLETED'
    ? CheckCircle
    : status === 'FAILED'
    ? AlertCircle
    : status === 'PROCESSING' || status === 'QUEUED'
    ? RefreshCcw
    : Clock;

  return (
    <span className={cn('flex items-center gap-1.5 text-xs font-medium', color)}>
      <Icon className={cn('h-3.5 w-3.5', (status === 'PROCESSING' || status === 'QUEUED') && 'animate-spin')} />
      {status.replace(/_/g, ' ')}
    </span>
  );
}

function JobCard({ job, projectId }: { job: VideoJob; projectId: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <JobStatusBadge status={job.status} />
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground capitalize">{job.type.replace(/_/g, ' ').toLowerCase()}</span>
          </div>

          {job.status === 'PROCESSING' && (
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Generating...</span>
                <span className="text-xs text-indigo-400">{job.progress ?? 0}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${job.progress ?? 0}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          )}

          {job.errorMessage && (
            <p className="text-xs text-red-400 bg-red-500/5 rounded-lg px-3 py-2 mb-2">{job.errorMessage}</p>
          )}

          <div className="text-xs text-muted-foreground">{formatRelativeTime(job.createdAt)}</div>
        </div>

        {job.outputUrl && (
          <a
            href={job.outputUrl}
            download
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </a>
        )}
      </div>

      {job.outputUrl && (
        <div className="mt-3">
          <video
            src={job.outputUrl}
            controls
            className="w-full max-h-64 rounded-lg object-contain bg-black"
            playsInline
          />
        </div>
      )}
    </div>
  );
}

function ScriptSection({ project, onGenerate, isGenerating }: {
  project: VideoProject;
  onGenerate: () => void;
  isGenerating: boolean;
}) {
  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-indigo-400" />
          <h3 className="text-sm font-semibold text-foreground">Script</h3>
        </div>
        {!project.script && (
          <motion.button
            onClick={onGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold text-indigo-400 hover:bg-indigo-600/30 transition-all disabled:opacity-50"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
            {isGenerating ? 'Generating...' : 'Generate Script'}
          </motion.button>
        )}
      </div>

      {project.script ? (
        <div className="rounded-xl border border-white/5 bg-black/20 p-4">
          <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">{project.script}</pre>
        </div>
      ) : (
        <div className="flex flex-col items-center py-8 text-center">
          <FileText className="h-8 w-8 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No script yet</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Generate an AI script based on your topic</p>
        </div>
      )}
    </GlassCard>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.projects.get(projectId) as any,
    staleTime: 5000,
  });

  const project: VideoProject | undefined = (data as any)?.data ?? data;

  // Connect to SSE for active jobs
  useEffect(() => {
    if (!activeJobId || !projectId) return;

    const token = localStorage.getItem('accessToken');
    const tenantId = localStorage.getItem('tenantId');
    const url = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/api/v1/video-projects/${projectId}/job/${activeJobId}/stream`;

    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload && payload.jobId === activeJobId) {
          queryClient.invalidateQueries({ queryKey: ['project', projectId] });
          if (payload.status === 'COMPLETED' || payload.status === 'FAILED') {
            setActiveJobId(null);
            setIsGeneratingVideo(false);
            es.close();
            if (payload.status === 'COMPLETED') {
              toast.success('Video generated successfully!');
            } else {
              toast.error('Video generation failed. Credits have been refunded.');
            }
          }
        }
      } catch {}
    };

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
    };

    return () => {
      es.close();
    };
  }, [activeJobId, projectId, queryClient]);

  // Auto-connect SSE if there's an active job
  useEffect(() => {
    if (!project) return;
    const activeJob = project.jobs?.find((j) =>
      j.status === 'QUEUED' || j.status === 'PROCESSING' || j.status === 'WAITING_FOR_WEBHOOK',
    );
    if (activeJob && !activeJobId) {
      setActiveJobId(activeJob.id);
      setIsGeneratingVideo(true);
    }
  }, [project, activeJobId]);

  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    try {
      await api.projects.generateScript(projectId);
      toast.success('Script generated!');
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate script');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateVideo = async (type: 'preview' | 'final' = 'final') => {
    setIsGeneratingVideo(true);
    try {
      const response: any = await api.projects.generateVideo(projectId, { type });
      const job = response?.data ?? response;
      setActiveJobId(job.id);
      toast.success('Video generation started!');
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to start generation');
      setIsGeneratingVideo(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
        <h2 className="text-lg font-semibold text-foreground">Project not found</h2>
        <p className="mt-1 text-sm text-muted-foreground">This project doesn't exist or you don't have access.</p>
        <Link href="/projects" className="mt-4 text-indigo-400 hover:text-indigo-300 text-sm">
          ← Back to projects
        </Link>
      </div>
    );
  }

  const latestJob = project.jobs?.[0];
  const hasCompletedVideo = latestJob?.status === 'COMPLETED' && latestJob.outputUrl;
  const hasScript = !!project.script;
  const isActivelyProcessing = isGeneratingVideo || !!project.jobs?.find((j) =>
    j.status === 'QUEUED' || j.status === 'PROCESSING' || j.status === 'WAITING_FOR_WEBHOOK',
  );

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/projects">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Projects
            </button>
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
          <span className="text-sm text-foreground font-medium truncate">{project.title}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video preview */}
            <GlassCard className="overflow-hidden p-0">
              <div className="relative aspect-video bg-black/50">
                {hasCompletedVideo ? (
                  <video
                    src={latestJob.outputUrl!}
                    controls
                    className="h-full w-full"
                    playsInline
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/5">
                      {isActivelyProcessing ? (
                        <motion.div
                          className="h-10 w-10 rounded-full border-2 border-indigo-500 border-t-transparent"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />
                      ) : (
                        <Video className="h-10 w-10 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">
                        {isActivelyProcessing ? 'Generating your video...' : 'No video yet'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {isActivelyProcessing
                          ? 'This may take 1-3 minutes'
                          : hasScript
                          ? 'Click Generate Video to start'
                          : 'Generate a script first'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Video actions */}
              {hasCompletedVideo && (
                <div className="flex items-center gap-3 border-t border-white/5 p-4">
                  <a
                    href={latestJob.outputUrl!}
                    download
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                  <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-all">
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                </div>
              )}
            </GlassCard>

            {/* Script */}
            <ScriptSection
              project={project}
              onGenerate={handleGenerateScript}
              isGenerating={isGeneratingScript}
            />

            {/* Jobs history */}
            {project.jobs && project.jobs.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-semibold text-foreground">Generation History</h3>
                <div className="space-y-3">
                  {project.jobs.map((job) => (
                    <JobCard key={job.id} job={job} projectId={projectId} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Project details */}
            <GlassCard>
              <h3 className="mb-4 text-sm font-semibold text-foreground">Project Details</h3>
              <div className="space-y-3">
                {[
                  { label: 'Type', value: project.type.replace(/_/g, ' ') },
                  { label: 'Language', value: project.language.toUpperCase() },
                  { label: 'Aspect Ratio', value: project.aspectRatio },
                  { label: 'Status', value: project.status.replace(/_/g, ' ') },
                  { label: 'Created', value: formatRelativeTime(project.createdAt) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className="text-xs font-medium text-foreground capitalize">{value.toLowerCase()}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Actions */}
            <GlassCard>
              <h3 className="mb-4 text-sm font-semibold text-foreground">Actions</h3>
              <div className="space-y-2">
                {!hasScript && (
                  <motion.button
                    onClick={handleGenerateScript}
                    disabled={isGeneratingScript}
                    className="flex w-full items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-sm font-semibold text-indigo-400 hover:bg-indigo-500/20 transition-all disabled:opacity-50"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {isGeneratingScript ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                    Generate Script
                  </motion.button>
                )}

                <motion.button
                  onClick={() => handleGenerateVideo('preview')}
                  disabled={!hasScript || isActivelyProcessing}
                  className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Eye className="h-4 w-4" />
                  Generate Preview
                  <span className="ml-auto text-xs text-muted-foreground/60">~2 credits</span>
                </motion.button>

                <motion.button
                  onClick={() => handleGenerateVideo('final')}
                  disabled={!hasScript || isActivelyProcessing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-purple-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {isActivelyProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4" />
                  )}
                  {isActivelyProcessing ? 'Processing...' : 'Generate Final Video'}
                </motion.button>
              </div>

              {isActivelyProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-500/5 border border-indigo-500/20 px-3 py-2"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400 flex-shrink-0" />
                  <span className="text-xs text-indigo-400">AI is working on your video. You'll be notified when it's ready.</span>
                </motion.div>
              )}
            </GlassCard>

            {/* Description */}
            {project.description && (
              <GlassCard>
                <h3 className="mb-2 text-sm font-semibold text-foreground">Description</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{project.description}</p>
              </GlassCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
