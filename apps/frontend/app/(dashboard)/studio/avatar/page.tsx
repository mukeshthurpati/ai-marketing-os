'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Zap, Loader2, Play, Wand2, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../../components/ui/glass-card';
import { useCredits } from '../../../../hooks/use-credits';
import api from '../../../../lib/api';
import { INDIAN_LANGUAGES, cn } from '../../../../lib/utils';
import type { Avatar, Voice } from '../../../../types';

const schema = z.object({
  title: z.string().min(3, 'Give your project a title'),
  script: z.string().min(10, 'Enter a script for your avatar'),
  avatarId: z.string().min(1, 'Select an avatar'),
  voiceId: z.string().min(1, 'Select a voice'),
  language: z.string(),
  aspectRatio: z.enum(['9:16', '16:9', '1:1']),
  topic: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

const ASPECT_RATIOS = [
  { id: '9:16', label: 'Vertical', icon: '📱' },
  { id: '16:9', label: 'Landscape', icon: '🖥️' },
  { id: '1:1', label: 'Square', icon: '🔲' },
];

export default function AvatarStudioPage() {
  const router = useRouter();
  const { available } = useCredits();
  const [isCreating, setIsCreating] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { language: 'hi', aspectRatio: '9:16' },
  });

  const selectedLanguage = watch('language');
  const selectedRatio = watch('aspectRatio');
  const selectedAvatarId = watch('avatarId');
  const selectedVoiceId = watch('voiceId');
  const topic = watch('topic');
  const script = watch('script');

  const { data: avatarsData } = useQuery({
    queryKey: ['avatars', selectedLanguage],
    queryFn: () => api.avatars.list({ language: selectedLanguage }) as any,
    staleTime: 60000,
  });

  const { data: voicesData } = useQuery({
    queryKey: ['voices', selectedLanguage],
    queryFn: () => api.voices.list({ language: selectedLanguage }) as any,
    staleTime: 60000,
  });

  const avatars: Avatar[] = (avatarsData as any)?.data?.avatars ?? [];
  const voices: Voice[] = (voicesData as any)?.data?.voices ?? [];

  const handleGenerateScript = async () => {
    if (!topic) { toast.error('Enter a topic first'); return; }
    setIsGeneratingScript(true);
    try {
      // Create a temp project to generate script, or call a dedicated endpoint
      const res: any = await api.projects.create({
        title: watch('title') || 'Untitled',
        type: 'AVATAR_VIDEO',
        language: selectedLanguage,
        aspectRatio: selectedRatio,
        description: topic,
      });
      const project = res?.data ?? res;
      const scriptRes: any = await api.projects.generateScript(project.id);
      const generatedScript = (scriptRes?.data ?? scriptRes)?.script;
      if (generatedScript) {
        setValue('script', generatedScript);
        toast.success('Script generated!');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate script');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsCreating(true);
    try {
      const res: any = await api.projects.create({
        title: data.title,
        type: 'AVATAR_VIDEO',
        language: data.language,
        aspectRatio: data.aspectRatio,
        description: data.topic,
        script: data.script,
        avatarId: data.avatarId,
        voiceId: data.voiceId,
      });
      const project = res?.data ?? res;
      // Immediately trigger video generation
      await api.projects.generateVideo(project.id, { type: 'final' });
      toast.success('Avatar video generation started!');
      router.push(`/projects/${project.id}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to start generation');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <Link href="/studio">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" /> Studio
            </button>
          </Link>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
          <span className="text-sm font-medium text-foreground">Avatar Video</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main form */}
            <div className="lg:col-span-2 space-y-5">
              {/* Title */}
              <GlassCard>
                <label className="mb-2 block text-sm font-semibold text-foreground">Project Title</label>
                <input
                  {...register('title')}
                  placeholder="e.g., Diwali Sale Announcement"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                />
                {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
              </GlassCard>

              {/* Language & Ratio */}
              <GlassCard>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-foreground">Language</label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setValue('language', e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50"
                    >
                      {INDIAN_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code} className="bg-background">{l.name} ({l.nativeName})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-foreground">Aspect Ratio</label>
                    <div className="flex gap-2">
                      {ASPECT_RATIOS.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setValue('aspectRatio', r.id as any)}
                          className={cn(
                            'flex flex-1 flex-col items-center rounded-xl border p-2.5 text-center text-xs transition-all',
                            selectedRatio === r.id
                              ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                              : 'border-white/5 bg-white/[0.02] text-muted-foreground hover:bg-white/5',
                          )}
                        >
                          <span className="text-base">{r.icon}</span>
                          <span className="mt-0.5 font-medium">{r.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>

              {/* Script */}
              <GlassCard>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">Script</label>
                  <div className="flex items-center gap-2">
                    <input
                      {...register('topic')}
                      placeholder="Topic / what to say..."
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 w-44"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateScript}
                      disabled={isGeneratingScript}
                      className="flex items-center gap-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 px-3 py-1.5 text-xs font-semibold text-indigo-400 hover:bg-indigo-600/30 transition-all disabled:opacity-50"
                    >
                      {isGeneratingScript ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                      AI Write
                    </button>
                  </div>
                </div>
                <textarea
                  {...register('script')}
                  placeholder="Enter your script here, or use AI Write to generate one from a topic..."
                  rows={6}
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                />
                {errors.script && <p className="mt-1 text-xs text-red-400">{errors.script.message}</p>}
                {script && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    ~{Math.ceil(script.split(/\s+/).length / 130)} min read · ~{Math.ceil(script.split(/\s+/).length / 130) * 10} credits
                  </div>
                )}
              </GlassCard>

              {/* Avatar selection */}
              <GlassCard>
                <label className="mb-3 block text-sm font-semibold text-foreground">Choose Avatar</label>
                {avatars.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                    {avatars.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setValue('avatarId', avatar.id)}
                        className={cn(
                          'flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all',
                          selectedAvatarId === avatar.id
                            ? 'border-indigo-500/50 bg-indigo-500/10'
                            : 'border-white/5 bg-white/[0.02] hover:bg-white/5',
                        )}
                      >
                        {avatar.thumbnailUrl ? (
                          <img src={avatar.thumbnailUrl} alt={avatar.name} className="h-12 w-12 rounded-full object-cover" />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white">
                            {avatar.name[0]}
                          </div>
                        )}
                        <span className="text-[10px] font-medium text-foreground leading-tight truncate w-full">{avatar.name.split(' ')[0]}</span>
                        {avatar.gender && (
                          <span className="text-[9px] text-muted-foreground capitalize">{avatar.gender}</span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center py-8 text-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Loading avatars...</p>
                    </div>
                  </div>
                )}
                {errors.avatarId && <p className="mt-2 text-xs text-red-400">{errors.avatarId.message}</p>}
              </GlassCard>

              {/* Voice selection */}
              <GlassCard>
                <label className="mb-3 block text-sm font-semibold text-foreground">Choose Voice</label>
                <div className="space-y-2">
                  {voices.length > 0 ? voices.map((voice) => (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => setValue('voiceId', voice.id)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all',
                        selectedVoiceId === voice.id
                          ? 'border-indigo-500/50 bg-indigo-500/10'
                          : 'border-white/5 bg-white/[0.02] hover:bg-white/5',
                      )}
                    >
                      <div className={cn(
                        'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm',
                        voice.gender === 'female' ? 'bg-pink-500/20 text-pink-400' : 'bg-blue-500/20 text-blue-400',
                      )}>
                        {voice.gender === 'female' ? '♀' : '♂'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground">{voice.name}</div>
                        <div className="text-xs text-muted-foreground capitalize">
                          {voice.style} · {voice.language.toUpperCase()}
                          {voice.accent ? ` · ${voice.accent}` : ''}
                        </div>
                      </div>
                      {voice.previewUrl && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); new Audio(voice.previewUrl!).play(); }}
                          className="flex-shrink-0 rounded-lg bg-white/10 p-1.5 text-muted-foreground hover:text-foreground"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                      )}
                    </button>
                  )) : (
                    <p className="text-sm text-muted-foreground py-4 text-center">Loading voices...</p>
                  )}
                </div>
                {errors.voiceId && <p className="mt-2 text-xs text-red-400">{errors.voiceId.message}</p>}
              </GlassCard>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Summary & Generate */}
              <GlassCard className="sticky top-6">
                <h3 className="mb-4 text-sm font-semibold text-foreground">Ready to Generate?</h3>
                <div className="space-y-2 mb-4">
                  {[
                    { label: 'Language', value: INDIAN_LANGUAGES.find(l => l.code === selectedLanguage)?.name ?? selectedLanguage },
                    { label: 'Format', value: selectedRatio },
                    { label: 'Avatar', value: avatars.find(a => a.id === selectedAvatarId)?.name ?? 'Not selected' },
                    { label: 'Voice', value: voices.find(v => v.id === selectedVoiceId)?.name ?? 'Not selected' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <span className="text-xs font-medium text-foreground truncate ml-2 max-w-[120px]">{value}</span>
                    </div>
                  ))}
                </div>

                <div className="mb-4 flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-indigo-400" />
                    <span className="text-xs text-foreground">Estimated cost</span>
                  </div>
                  <span className="text-sm font-semibold text-indigo-400">~10 credits</span>
                </div>

                <div className="text-xs text-muted-foreground mb-4">
                  You have <span className="text-foreground font-medium">{available}</span> credits
                </div>

                <motion.button
                  type="submit"
                  disabled={isCreating || available < 10}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Zap className="h-4 w-4" /> Generate Video</>}
                </motion.button>

                {available < 10 && (
                  <p className="mt-2 text-center text-xs text-red-400">
                    Insufficient credits.{' '}
                    <a href="/billing" className="underline hover:text-red-300">Upgrade</a>
                  </p>
                )}
              </GlassCard>

              {/* Tips */}
              <GlassCard>
                <h3 className="mb-3 text-xs font-semibold text-foreground uppercase tracking-wider">Tips</h3>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    Scripts of 100-150 words generate the best 1-minute videos
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    Use simple, conversational language for better lip sync
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    Preview (2 credits) before final render to check quality
                  </li>
                </ul>
              </GlassCard>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
