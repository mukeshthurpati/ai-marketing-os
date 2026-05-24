'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Film, Sparkles, Upload, Clock, Wand2, ChevronRight,
  Loader2, AlertCircle, Play, Zap,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const REEL_STYLES = [
  { id: 'trending', label: 'Trending Hook', emoji: '🔥', desc: 'Start with a viral hook' },
  { id: 'storytelling', label: 'Storytelling', emoji: '📖', desc: 'Narrative arc structure' },
  { id: 'educational', label: 'Educational', emoji: '💡', desc: 'Teach something valuable' },
  { id: 'product', label: 'Product Demo', emoji: '🛍️', desc: 'Show your product' },
  { id: 'testimonial', label: 'Testimonial', emoji: '⭐', desc: 'Social proof format' },
  { id: 'behind_scenes', label: 'Behind the Scenes', emoji: '🎬', desc: 'Authentic BTS content' },
];

const DURATIONS = [
  { value: 15, label: '15s', credits: 3 },
  { value: 30, label: '30s', credits: 5 },
  { value: 60, label: '60s', credits: 8 },
  { value: 90, label: '90s', credits: 12 },
];

const LANGUAGES = [
  { code: 'hi', label: 'Hindi' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'mr', label: 'Marathi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'kn', label: 'Kannada' },
];

export default function ReelsStudioPage() {
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('trending');
  const [duration, setDuration] = useState(30);
  const [language, setLanguage] = useState('hi');
  const [script, setScript] = useState('');
  const [generatingScript, setGeneratingScript] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const selectedDuration = DURATIONS.find((d) => d.value === duration)!;

  const handleGenerateScript = async () => {
    if (!topic.trim()) { toast.error('Enter a topic first'); return; }
    setGeneratingScript(true);
    setError('');
    try {
      const res: any = await api.projects.create({
        title: topic,
        type: 'SHORT_REEL',
        language,
        duration,
      });
      const projectId = res.data?.id;
      if (!projectId) throw new Error('Failed to create project');
      const scriptRes: any = await api.projects.generateScript(projectId);
      setScript(scriptRes.data?.script ?? scriptRes.script ?? '');
      toast.success('Script generated!');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleGenerate = async () => {
    if (!script.trim()) { toast.error('Generate or write a script first'); return; }
    setGenerating(true);
    setError('');
    try {
      const res: any = await api.projects.create({
        title: topic || 'Reel',
        type: 'SHORT_REEL',
        script,
        language,
        duration,
        style,
      });
      const projectId = res.data?.id;
      await api.projects.generateVideo(projectId, { type: 'final' });
      toast.success('Reel queued for generation!');
      router.push(`/projects/${projectId}`);
    } catch (e: any) {
      setError(e.message);
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-2 text-sm text-white/40 mb-4">
          <span className="hover:text-white cursor-pointer" onClick={() => router.push('/studio')}>Studio</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-white">Short Reels</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
            <Film className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Short Reels Creator</h1>
            <p className="text-white/50 text-sm">AI-powered viral reels for Instagram, YouTube Shorts & more</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Config */}
        <div className="lg:col-span-2 space-y-6">
          {/* Topic */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-3">Topic / Idea</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. 5 morning habits that changed my life"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors"
            />
          </motion.div>

          {/* Style */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Reel Style</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {REEL_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    style === s.id
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-2xl mb-1">{s.emoji}</div>
                  <div className="text-sm font-medium text-white">{s.label}</div>
                  <div className="text-xs text-white/40 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Duration + Language row */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-6">
              <label className="block text-sm font-medium text-white/70 mb-3">
                <Clock className="w-4 h-4 inline mr-1.5" />Duration
              </label>
              <div className="grid grid-cols-4 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setDuration(d.value)}
                    className={`py-2.5 rounded-lg text-sm font-medium border transition-all ${
                      duration === d.value
                        ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                        : 'border-white/10 text-white/60 hover:border-white/20'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <label className="block text-sm font-medium text-white/70 mb-3">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary-500"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-dark-800">{l.label}</option>
                ))}
              </select>
            </div>
          </motion.div>

          {/* Script Editor */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="glass-card p-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-white/70">Script</label>
              <button
                onClick={handleGenerateScript}
                disabled={generatingScript || !topic.trim()}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary-500/20 text-primary-400 border border-primary-500/30 text-sm hover:bg-primary-500/30 disabled:opacity-50 transition-all"
              >
                {generatingScript ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                AI Generate Script
              </button>
            </div>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={8}
              placeholder="Your reel script will appear here, or write your own..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors resize-none font-mono text-sm"
            />
            {script && (
              <div className="mt-2 flex items-center gap-4 text-xs text-white/40">
                <span>{script.split(' ').length} words</span>
                <span>~{Math.round(script.split(' ').length / 2.5)}s read time</span>
              </div>
            )}
          </motion.div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>

        {/* Right — Summary */}
        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6 sticky top-6">
            <h3 className="font-semibold text-white mb-4">Reel Summary</h3>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Style</span>
                <span className="text-white">{REEL_STYLES.find(s => s.id === style)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Duration</span>
                <span className="text-white">{duration} seconds</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Language</span>
                <span className="text-white">{LANGUAGES.find(l => l.code === language)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Script</span>
                <span className={script ? 'text-green-400' : 'text-white/30'}>
                  {script ? `${script.split(' ').length} words` : 'Not written'}
                </span>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Credits Required</span>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="text-xl font-bold text-white">{selectedDuration.credits}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating || !script.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold hover:shadow-lg hover:shadow-pink-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Generating...</>
              ) : (
                <><Film className="w-5 h-5" />Create Reel</>
              )}
            </button>

            {/* Tips */}
            <div className="mt-4 p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-white/40 font-medium mb-2">💡 Pro Tips</p>
              <ul className="space-y-1.5 text-xs text-white/30">
                <li>• Hook viewers in the first 3 seconds</li>
                <li>• Keep sentences short and punchy</li>
                <li>• End with a clear CTA</li>
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
