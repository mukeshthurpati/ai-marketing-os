'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Languages, ChevronRight, Upload, Loader2, Zap,
  AlertCircle, FileVideo, ArrowRight, Check,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const LANGUAGE_PAIRS = [
  { from: 'en', fromLabel: 'English', to: 'hi', toLabel: 'Hindi', credits: 8, popular: true },
  { from: 'hi', fromLabel: 'Hindi', to: 'en', toLabel: 'English', credits: 8, popular: true },
  { from: 'en', fromLabel: 'English', to: 'ta', toLabel: 'Tamil', credits: 8, popular: false },
  { from: 'en', fromLabel: 'English', to: 'te', toLabel: 'Telugu', credits: 8, popular: false },
  { from: 'en', fromLabel: 'English', to: 'mr', toLabel: 'Marathi', credits: 8, popular: false },
  { from: 'en', fromLabel: 'English', to: 'bn', toLabel: 'Bengali', credits: 8, popular: false },
  { from: 'hi', fromLabel: 'Hindi', to: 'ta', toLabel: 'Tamil', credits: 10, popular: false },
  { from: 'hi', fromLabel: 'Hindi', to: 'te', toLabel: 'Telugu', credits: 10, popular: false },
];

const TARGET_LANGS = [
  { code: 'hi', label: 'Hindi' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'mr', label: 'Marathi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'kn', label: 'Kannada' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'ml', label: 'Malayalam' },
];

export default function DubbingStudioPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('hi');
  const [preserveVoice, setPreserveVoice] = useState(true);
  const [lipSync, setLipSync] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const credits = 12 + (lipSync ? 5 : 0) + (preserveVoice ? 3 : 0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) { toast.error('Please select a video file'); return; }
    if (file.size > 500 * 1024 * 1024) { toast.error('File too large. Max 500MB'); return; }
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
  };

  const handleDub = async () => {
    if (!videoUrl && !videoFile) { toast.error('Upload a video first'); return; }
    setGenerating(true);
    setError('');
    try {
      const res: any = await api.projects.create({
        title: `Dubbing - ${targetLang.toUpperCase()} - ${new Date().toLocaleDateString()}`,
        type: 'DUBBING',
        sourceLang,
        targetLang,
        preserveVoice,
        lipSync,
        sourceUrl: videoUrl || undefined,
      });
      const projectId = res.data?.id;
      await api.projects.generateVideo(projectId, { type: 'dubbing' });
      toast.success('Dubbing job queued!');
      router.push(`/projects/${projectId}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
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
          <span className="text-white">Dubbing</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
            <Languages className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Video Dubbing & Translation</h1>
            <p className="text-white/50 text-sm">Auto-dub your videos in 13+ Indian languages with lip-sync</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Video Upload */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-3">Source Video</label>
            {videoUrl ? (
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                <video src={videoUrl} controls className="w-full h-full object-contain" />
                <button
                  onClick={() => { setVideoUrl(''); setVideoFile(null); }}
                  className="absolute top-3 right-3 p-1.5 bg-black/50 rounded-lg text-white/60 hover:text-white"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/10 hover:border-white/30 rounded-xl p-12 text-center cursor-pointer transition-all group"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4 group-hover:bg-white/10 transition-all">
                  <FileVideo className="w-8 h-8 text-white/30" />
                </div>
                <p className="text-white/60 font-medium">Click to upload your video</p>
                <p className="text-white/30 text-sm mt-1">MP4, MOV, AVI · Max 500MB</p>
              </div>
            )}

            {/* URL input alternative */}
            <div className="mt-3">
              <p className="text-xs text-white/30 mb-2">Or paste a video URL</p>
              <input
                value={videoFile ? '' : videoUrl}
                onChange={(e) => { setVideoUrl(e.target.value); setVideoFile(null); }}
                placeholder="https://..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500"
              />
            </div>

            <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleFileSelect} />
          </motion.div>

          {/* Language Selection */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Translation Direction</label>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-xs text-white/40 mb-1.5 block">Source Language</label>
                <select
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary-500"
                >
                  {TARGET_LANGS.map(l => (
                    <option key={l.code} value={l.code} className="bg-dark-800">{l.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex-shrink-0 pt-5">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-white/40" />
                </div>
              </div>
              <div className="flex-1">
                <label className="text-xs text-white/40 mb-1.5 block">Target Language</label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary-500"
                >
                  {TARGET_LANGS.filter(l => l.code !== sourceLang).map(l => (
                    <option key={l.code} value={l.code} className="bg-dark-800">{l.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>

          {/* Options */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Dubbing Options</label>
            <div className="space-y-3">
              {[
                {
                  id: 'preserveVoice',
                  state: preserveVoice,
                  setter: setPreserveVoice,
                  label: 'Voice Cloning',
                  desc: 'Preserve the original speaker\'s voice characteristics',
                  extraCredits: '+3 credits',
                },
                {
                  id: 'lipSync',
                  state: lipSync,
                  setter: setLipSync,
                  label: 'Lip Sync',
                  desc: 'Synchronize mouth movements with dubbed audio',
                  extraCredits: '+5 credits',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => opt.setter(!opt.state)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    opt.state
                      ? 'border-green-500 bg-green-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                      opt.state ? 'bg-green-500 border-green-500' : 'border-white/20'
                    }`}>
                      {opt.state && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{opt.label}</div>
                      <div className="text-xs text-white/40">{opt.desc}</div>
                    </div>
                  </div>
                  <span className="text-xs text-white/40 flex-shrink-0 ml-4">{opt.extraCredits}</span>
                </button>
              ))}
            </div>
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
            <h3 className="font-semibold text-white mb-4">Dubbing Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Video</span>
                <span className="text-white">{videoFile?.name ?? (videoUrl ? 'URL' : 'None')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">From → To</span>
                <span className="text-white">
                  {TARGET_LANGS.find(l=>l.code===sourceLang)?.label} → {TARGET_LANGS.find(l=>l.code===targetLang)?.label}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Lip Sync</span>
                <span className={lipSync ? 'text-green-400' : 'text-white/30'}>{lipSync ? 'On' : 'Off'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Voice Clone</span>
                <span className={preserveVoice ? 'text-green-400' : 'text-white/30'}>{preserveVoice ? 'On' : 'Off'}</span>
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
              onClick={handleDub}
              disabled={generating || (!videoUrl && !videoFile)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Processing...</>
              ) : (
                <><Languages className="w-5 h-5" />Start Dubbing</>
              )}
            </button>

            <div className="mt-4 p-3 bg-white/5 rounded-xl">
              <p className="text-xs text-white/40 font-medium mb-2">⏱ Processing time</p>
              <p className="text-xs text-white/30">~2-5 minutes for a 1 minute video</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
