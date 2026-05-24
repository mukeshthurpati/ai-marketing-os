'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ImageIcon, ChevronRight, Wand2, Loader2, Zap,
  AlertCircle, Download, RefreshCw, Sparkles,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const THUMBNAIL_STYLES = [
  { id: 'youtube', label: 'YouTube', emoji: '▶️', desc: 'High contrast, bold text', ratio: '16:9' },
  { id: 'instagram', label: 'Instagram', emoji: '📸', desc: 'Square, aesthetic', ratio: '1:1' },
  { id: 'reels', label: 'Reels/Shorts', emoji: '🎬', desc: 'Vertical, full-screen', ratio: '9:16' },
  { id: 'linkedin', label: 'LinkedIn', emoji: '💼', desc: 'Professional look', ratio: '1.91:1' },
  { id: 'twitter', label: 'Twitter/X', emoji: '𝕏', desc: 'Wide, eye-catching', ratio: '2:1' },
  { id: 'blog', label: 'Blog Header', emoji: '📝', desc: 'Horizontal editorial', ratio: '2.4:1' },
];

const COLOR_SCHEMES = [
  { id: 'vibrant', label: 'Vibrant', colors: ['#FF6B35', '#F7C59F', '#EFEFD0'] },
  { id: 'dark', label: 'Dark', colors: ['#0A0A0A', '#1A1A2E', '#16213E'] },
  { id: 'gradient', label: 'Gradient', colors: ['#667eea', '#764ba2', '#f64f59'] },
  { id: 'minimal', label: 'Minimal', colors: ['#FFFFFF', '#F5F5F5', '#333333'] },
  { id: 'neon', label: 'Neon', colors: ['#00FF88', '#00BFFF', '#FF00FF'] },
  { id: 'earth', label: 'Earth Tones', colors: ['#8B4513', '#D2691E', '#F5DEB3'] },
];

export default function ThumbnailsStudioPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [style, setStyle] = useState('youtube');
  const [colorScheme, setColorScheme] = useState('vibrant');
  const [bgPrompt, setBgPrompt] = useState('');
  const [includeText, setIncludeText] = useState(true);
  const [generateVariants, setGenerateVariants] = useState(3);
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [error, setError] = useState('');

  const credits = generateVariants * 2;

  const handleGenerate = async () => {
    if (!title.trim() && !bgPrompt.trim()) {
      toast.error('Enter a title or background description');
      return;
    }
    setGenerating(true);
    setError('');
    setResults([]);
    try {
      const res: any = await api.projects.create({
        title: title || 'Thumbnail',
        type: 'THUMBNAIL',
        thumbnailTitle: title,
        thumbnailSubtitle: subtitle,
        style,
        colorScheme,
        backgroundPrompt: bgPrompt,
        includeText,
        variants: generateVariants,
      });
      const projectId = res.data?.id;
      await api.projects.generateVideo(projectId, { type: 'thumbnail' });
      toast.success('Thumbnail generation started!');
      router.push(`/projects/${projectId}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-2 text-sm text-white/40 mb-4">
          <span className="hover:text-white cursor-pointer" onClick={() => router.push('/studio')}>Studio</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-white">AI Thumbnails</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Thumbnail Generator</h1>
            <p className="text-white/50 text-sm">Create click-worthy thumbnails for any platform</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Text content */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Text Content</label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/40 block mb-1.5">Main Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 10 लाख कैसे कमाएं"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 text-lg font-bold"
                />
              </div>
              <div>
                <label className="text-xs text-white/40 block mb-1.5">Subtitle / Tagline <span className="text-white/20">(optional)</span></label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Step-by-step guide for beginners"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Platform/Style */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Platform & Format</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {THUMBNAIL_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    style === s.id
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-2xl mb-1">{s.emoji}</div>
                  <div className="text-sm font-medium text-white">{s.label}</div>
                  <div className="text-xs text-white/40">{s.ratio} · {s.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Color scheme */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Color Scheme</label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {COLOR_SCHEMES.map((scheme) => (
                <button
                  key={scheme.id}
                  onClick={() => setColorScheme(scheme.id)}
                  className={`p-3 rounded-xl border transition-all ${
                    colorScheme === scheme.id
                      ? 'border-purple-500 ring-1 ring-purple-500'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex gap-1 mb-2 justify-center">
                    {scheme.colors.map((c, i) => (
                      <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <div className="text-xs text-white/60 text-center">{scheme.label}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Background AI Prompt */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="glass-card p-6">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <label className="text-sm font-medium text-white/70">AI Background Description</label>
              <span className="text-xs text-white/30">(optional)</span>
            </div>
            <input
              value={bgPrompt}
              onChange={(e) => setBgPrompt(e.target.value)}
              placeholder="e.g. A golden sunset over Indian mountains with money raining down"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </motion.div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>

        {/* Summary */}
        <div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6 sticky top-6">
            <h3 className="font-semibold text-white mb-4">Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Platform</span>
                <span className="text-white">{THUMBNAIL_STYLES.find(s=>s.id===style)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Ratio</span>
                <span className="text-white">{THUMBNAIL_STYLES.find(s=>s.id===style)?.ratio}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Color Scheme</span>
                <span className="text-white">{COLOR_SCHEMES.find(s=>s.id===colorScheme)?.label}</span>
              </div>
            </div>

            {/* Variants */}
            <div className="mb-6">
              <label className="text-sm font-medium text-white/70 mb-3 block">Variants to Generate</label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 3, 6].map((n) => (
                  <button
                    key={n}
                    onClick={() => setGenerateVariants(n)}
                    className={`py-2 rounded-lg text-sm border transition-all ${
                      generateVariants === n
                        ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                        : 'border-white/10 text-white/50 hover:border-white/20'
                    }`}
                  >
                    {n} {n === 1 ? 'variant' : 'variants'}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Credits</span>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="text-xl font-bold text-white">{credits}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating || (!title.trim() && !bgPrompt.trim())}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Generating...</>
              ) : (
                <><Wand2 className="w-5 h-5" />Generate Thumbnails</>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
