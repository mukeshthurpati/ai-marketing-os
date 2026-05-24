'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  Mic2, Plus, Wand2, Loader2, Check, Trash2,
  Star, Edit3, Copy, Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import { INDIAN_LANGUAGES, cn } from '../../../lib/utils';
import api from '../../../lib/api';
import type { BrandVoice } from '../../../types';

const TONES = ['Professional', 'Friendly', 'Casual', 'Authoritative', 'Inspirational', 'Humorous', 'Empathetic'];
const VOICE_TYPES = ['Conversational', 'Formal', 'Educational', 'Storytelling', 'Sales-driven', 'Community-focused'];

export default function BrandVoicePage() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<Record<string, string>>({});

  const { data } = useQuery({
    queryKey: ['brand-voices'],
    queryFn: () => api.brandVoice.list() as any,
    staleTime: 60000,
  });

  const voices: BrandVoice[] = (data as any)?.data?.voices ?? [];

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      tone: '',
      voiceType: '',
      languagePreference: 'hi',
      formalityLevel: 5,
      emojiUsage: false,
      keywords: '',
      avoidWords: '',
      sampleContent: '',
    },
  });

  const onSave = async (formData: any) => {
    setIsSaving(true);
    try {
      await api.brandVoice.create({
        ...formData,
        keywords: formData.keywords ? formData.keywords.split(',').map((k: string) => k.trim()) : [],
        avoidWords: formData.avoidWords ? formData.avoidWords.split(',').map((k: string) => k.trim()) : [],
      });
      toast.success('Brand voice created!');
      reset();
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ['brand-voices'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to create brand voice');
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerate = async (voiceId: string, voiceName: string) => {
    setGeneratingFor(voiceId);
    try {
      const res: any = await api.brandVoice.generateContent({
        voiceId,
        contentType: 'instagram_caption',
        topic: 'Diwali sale promotion for our new collection',
      });
      const content = (res?.data ?? res)?.content;
      setGeneratedContent((prev) => ({ ...prev, [voiceId]: content }));
      toast.success('Content generated!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate content');
    } finally {
      setGeneratingFor(null);
    }
  };

  const formalityLevel = watch('formalityLevel');
  const selectedTone = watch('tone');
  const selectedVoiceType = watch('voiceType');

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Brand Voice</h1>
            <p className="mt-1 text-sm text-muted-foreground">Define how your brand communicates across all AI-generated content</p>
          </div>
          <motion.button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-purple-500 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="h-4 w-4" />
            New Brand Voice
          </motion.button>
        </div>

        {/* Create form */}
        {showCreate && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <GlassCard>
              <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Mic2 className="h-4 w-4 text-indigo-400" />
                Create Brand Voice Profile
              </h2>
              <form onSubmit={handleSubmit(onSave)} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Voice Name</label>
                    <input
                      {...register('name', { required: true })}
                      placeholder="e.g., Main Brand Voice, Diwali Campaign"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Primary Language</label>
                    <select
                      {...register('languagePreference')}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50"
                    >
                      {INDIAN_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code} className="bg-background">{l.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tone */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-foreground">Tone</label>
                  <div className="flex flex-wrap gap-2">
                    {TONES.map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setValue('tone', tone)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                          selectedTone === tone
                            ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                            : 'border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice type */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-foreground">Content Style</label>
                  <div className="flex flex-wrap gap-2">
                    {VOICE_TYPES.map((vt) => (
                      <button
                        key={vt}
                        type="button"
                        onClick={() => setValue('voiceType', vt)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                          selectedVoiceType === vt
                            ? 'border-purple-500/50 bg-purple-500/10 text-purple-300'
                            : 'border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {vt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Formality slider */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-medium text-foreground">Formality Level</label>
                    <span className="text-xs text-muted-foreground">{formalityLevel}/10</span>
                  </div>
                  <input
                    {...register('formalityLevel', { valueAsNumber: true })}
                    type="range"
                    min={1}
                    max={10}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                    <span>Very Casual</span>
                    <span>Very Formal</span>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Keywords to Use</label>
                    <input
                      {...register('keywords')}
                      placeholder="trust, quality, innovation (comma separated)"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Words to Avoid</label>
                    <input
                      {...register('avoidWords')}
                      placeholder="cheap, problem, issue (comma separated)"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Sample Content (Optional)</label>
                  <textarea
                    {...register('sampleContent')}
                    placeholder="Paste example content that represents your brand voice..."
                    rows={3}
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input {...register('emojiUsage')} type="checkbox" className="accent-indigo-600" />
                  <span className="text-xs text-muted-foreground">Use emojis in generated content</span>
                </label>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    Save Brand Voice
                  </button>
                  <button type="button" onClick={() => setShowCreate(false)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}

        {/* Voices list */}
        {voices.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {voices.map((voice) => (
              <motion.div
                key={voice.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <GlassCard className="h-full flex flex-col">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15">
                        <Mic2 className="h-4 w-4 text-indigo-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{voice.name}</span>
                          {voice.isDefault && <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {INDIAN_LANGUAGES.find(l => l.code === voice.languagePreference)?.name ?? voice.languagePreference}
                          {voice.tone ? ` · ${voice.tone}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Formality indicator */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-muted-foreground">Formality</span>
                      <span className="text-[10px] text-muted-foreground">{voice.formalityLevel}/10</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-500"
                        style={{ width: `${(voice.formalityLevel / 10) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Test generation */}
                  <div className="mt-auto">
                    <button
                      onClick={() => handleGenerate(voice.id, voice.name)}
                      disabled={generatingFor === voice.id}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-400 hover:bg-indigo-500/20 transition-all disabled:opacity-50"
                    >
                      {generatingFor === voice.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Test Generate
                    </button>

                    {generatedContent[voice.id] && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 rounded-xl border border-white/5 bg-black/20 p-3"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Generated</span>
                          <button
                            onClick={() => navigator.clipboard.writeText(generatedContent[voice.id])}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-foreground leading-relaxed">{generatedContent[voice.id]}</p>
                      </motion.div>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        ) : !showCreate ? (
          <GlassCard className="flex flex-col items-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/10">
              <Mic2 className="h-8 w-8 text-indigo-400" />
            </div>
            <p className="text-lg font-semibold text-foreground">No brand voices yet</p>
            <p className="mt-1 text-sm text-muted-foreground max-w-xs">
              Create a brand voice profile to ensure all AI-generated content sounds like your brand
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Brand Voice
            </button>
          </GlassCard>
        ) : null}
      </div>
    </div>
  );
}
