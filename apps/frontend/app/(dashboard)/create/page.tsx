'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ChevronRight, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import { useCredits, useCreditEstimate } from '../../../hooks/use-credits';
import api from '../../../lib/api';
import { VIDEO_TYPES, INDIAN_LANGUAGES, cn } from '../../../lib/utils';

const STEPS = ['Goal', 'Details', 'Language', 'Generate'] as const;

const schema = z.object({
  type: z.string().min(1),
  title: z.string().min(3, 'Give your project a title'),
  topic: z.string().min(5, 'Describe what your video is about'),
  language: z.string(),
  aspectRatio: z.enum(['9:16', '16:9', '1:1']),
});
type FormData = z.infer<typeof schema>;

const ASPECT_RATIOS = [
  { id: '9:16', label: 'Vertical', sub: 'Reels / TikTok / Shorts', icon: '📱' },
  { id: '16:9', label: 'Landscape', sub: 'YouTube / LinkedIn', icon: '🖥️' },
  { id: '1:1', label: 'Square', sub: 'Instagram / Facebook', icon: '🔲' },
];

export default function CreatePage() {
  const router = useRouter();
  const { available } = useCredits();
  const [step, setStep] = useState(0);
  const [isCreating, setIsCreating] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: '', language: 'hi', aspectRatio: '9:16' },
  });

  const selectedType = watch('type');
  const selectedLang = watch('language');
  const selectedRatio = watch('aspectRatio');

  const { data: costData } = useCreditEstimate(
    selectedType ? 'AVATAR_VIDEO_PER_MINUTE' : '',
    1,
  );
  const cost = (costData as any)?.data?.credits ?? 10;
  const canAfford = available >= cost;

  const onSubmit = async (data: FormData) => {
    if (!canAfford) {
      toast.error('Insufficient credits. Please upgrade your plan.');
      return;
    }

    setIsCreating(true);
    try {
      const response: any = await api.projects.create({
        title: data.title,
        type: data.type,
        language: data.language,
        aspectRatio: data.aspectRatio,
        description: data.topic,
      });

      const project = response?.data ?? response;
      toast.success('Project created!');
      router.push(`/projects/${project.id}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <motion.div className="mb-8 text-center" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground">
            Create <span className="gradient-text">AI Content</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">What do you want to create today?</p>
        </motion.div>

        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-center gap-0">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <button
                onClick={() => i < step && setStep(i)}
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-all',
                  i === step
                    ? 'bg-indigo-600 text-white shadow-glow'
                    : i < step
                    ? 'bg-indigo-600/30 text-indigo-400 cursor-pointer'
                    : 'bg-white/5 text-muted-foreground cursor-not-allowed',
                )}
              >
                {i < step ? '✓' : i + 1}
              </button>
              <span className={cn('ml-2 text-xs font-medium hidden sm:block', i === step ? 'text-foreground' : 'text-muted-foreground')}>
                {label}
              </span>
              {i < STEPS.length - 1 && <div className={cn('mx-3 h-px w-8 sm:w-12', i < step ? 'bg-indigo-500/50' : 'bg-white/10')} />}
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">

            {/* Step 0: Goal */}
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <GlassCard>
                  <h2 className="mb-4 text-sm font-semibold text-foreground">What do you want to create?</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {VIDEO_TYPES.map((type) => (
                      <motion.button
                        key={type.id}
                        type="button"
                        onClick={() => { setValue('type', type.id); nextStep(); }}
                        className={cn(
                          'flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all',
                          selectedType === type.id
                            ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                            : 'border-white/5 bg-white/[0.02] text-foreground hover:border-white/10 hover:bg-white/5',
                        )}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="text-2xl">{type.icon}</span>
                        <span className="text-xs font-semibold">{type.label}</span>
                        <span className="text-[10px] text-muted-foreground">{type.description}</span>
                      </motion.button>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {/* Step 1: Details */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <GlassCard>
                  <h2 className="mb-4 text-sm font-semibold text-foreground">Tell us about your video</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Project Title</label>
                      <input
                        {...register('title')}
                        placeholder="e.g., Product Launch Video for Diwali"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                        What is this video about?
                      </label>
                      <textarea
                        {...register('topic')}
                        placeholder="Describe your product, service, or message. AI will generate the script."
                        rows={4}
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none resize-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {errors.topic && <p className="mt-1 text-xs text-red-400">{errors.topic.message}</p>}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {/* Step 2: Language & Ratio */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <GlassCard>
                  <h2 className="mb-4 text-sm font-semibold text-foreground">Choose Language</h2>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {INDIAN_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setValue('language', lang.code)}
                        className={cn(
                          'rounded-lg border p-2.5 text-center transition-all',
                          selectedLang === lang.code
                            ? 'border-indigo-500/50 bg-indigo-500/10'
                            : 'border-white/5 bg-white/[0.02] hover:bg-white/5',
                        )}
                      >
                        <div className="text-xs font-semibold text-foreground">{lang.name}</div>
                        <div className="text-[10px] text-muted-foreground">{lang.nativeName}</div>
                      </button>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard>
                  <h2 className="mb-4 text-sm font-semibold text-foreground">Aspect Ratio</h2>
                  <div className="grid grid-cols-3 gap-3">
                    {ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio.id}
                        type="button"
                        onClick={() => setValue('aspectRatio', ratio.id as any)}
                        className={cn(
                          'rounded-xl border p-4 text-center transition-all',
                          selectedRatio === ratio.id
                            ? 'border-indigo-500/50 bg-indigo-500/10'
                            : 'border-white/5 bg-white/[0.02] hover:bg-white/5',
                        )}
                      >
                        <div className="text-2xl mb-1">{ratio.icon}</div>
                        <div className="text-xs font-semibold text-foreground">{ratio.label}</div>
                        <div className="text-[10px] text-muted-foreground">{ratio.sub}</div>
                      </button>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {/* Step 3: Confirm & Create */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <GlassCard>
                  <h2 className="mb-6 text-sm font-semibold text-foreground">Ready to create</h2>
                  <div className="space-y-3 mb-6">
                    {[
                      { label: 'Type', value: VIDEO_TYPES.find((t) => t.id === selectedType)?.label },
                      { label: 'Language', value: INDIAN_LANGUAGES.find((l) => l.code === selectedLang)?.name },
                      { label: 'Aspect Ratio', value: selectedRatio },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between rounded-lg bg-white/[0.03] px-4 py-3">
                        <span className="text-sm text-muted-foreground">{label}</span>
                        <span className="text-sm font-medium text-foreground">{value}</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-indigo-400" />
                        <span className="text-sm text-foreground">Credit cost (per minute)</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-indigo-400">{cost} credits</span>
                        <div className="text-xs text-muted-foreground">You have {available}</div>
                      </div>
                    </div>
                    {!canAfford && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
                        Insufficient credits. Please upgrade your plan.
                      </div>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isCreating || !canAfford || !selectedType}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: canAfford ? 1.01 : 1 }}
                    whileTap={{ scale: canAfford ? 0.99 : 1 }}
                  >
                    {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Zap className="h-4 w-4" /> Create Project</>}
                  </motion.button>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          {step > 0 && (
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
              >
                Back
              </button>
              {step < STEPS.length - 1 && (
                <motion.button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
