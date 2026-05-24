'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Subtitles, ChevronRight, Upload, Loader2, Zap,
  AlertCircle, FileVideo, Download, Type, Check,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const CAPTION_STYLES = [
  { id: 'subtitle', label: 'Classic Subtitle', desc: 'Standard bottom captions', color: '#ffffff', bg: 'rgba(0,0,0,0.7)' },
  { id: 'bold_word', label: 'Bold Word Highlight', desc: 'One word at a time, bold', color: '#FFDD00', bg: 'transparent' },
  { id: 'animated', label: 'Animated Pop', desc: 'Words pop in with animations', color: '#ffffff', bg: '#6366f1' },
  { id: 'karaoke', label: 'Karaoke Style', desc: 'Words change color as spoken', color: '#00ff88', bg: 'transparent' },
  { id: 'minimal', label: 'Minimal White', desc: 'Clean, no background', color: '#ffffff', bg: 'transparent' },
  { id: 'viral', label: 'Viral Reels', desc: 'TikTok/Reels style, centered', color: '#fff', bg: '#ff4444' },
];

const LANGUAGES = [
  { code: 'hi', label: 'Hindi' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'mr', label: 'Marathi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'auto', label: 'Auto-detect' },
];

const FONT_SIZES = ['Small', 'Medium', 'Large', 'Extra Large'];

export default function CaptionsStudioPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [captionStyle, setCaptionStyle] = useState('viral');
  const [language, setLanguage] = useState('auto');
  const [fontSize, setFontSize] = useState('Medium');
  const [addEmojis, setAddEmojis] = useState(true);
  const [burnIn, setBurnIn] = useState(true);
  const [exportSRT, setExportSRT] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const credits = 5 + (burnIn ? 3 : 0) + (exportSRT ? 0 : 0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) { toast.error('Please select a video file'); return; }
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!videoUrl && !videoFile) { toast.error('Upload a video first'); return; }
    setGenerating(true);
    setError('');
    try {
      const res: any = await api.projects.create({
        title: `Captions - ${new Date().toLocaleDateString()}`,
        type: 'CAPTIONS',
        language,
        captionStyle,
        fontSize,
        addEmojis,
        burnIn,
        exportSRT,
      });
      const projectId = res.data?.id;
      await api.projects.generateVideo(projectId, { type: 'captions' });
      toast.success('Caption generation started!');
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
          <span className="text-white">Auto Captions</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
            <Subtitles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Auto Captions Generator</h1>
            <p className="text-white/50 text-sm">AI captions with viral-style formatting for social media</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Upload */}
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
                className="border-2 border-dashed border-white/10 hover:border-orange-500/50 rounded-xl p-12 text-center cursor-pointer transition-all group"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-500/10 transition-all">
                  <FileVideo className="w-8 h-8 text-white/30 group-hover:text-orange-400" />
                </div>
                <p className="text-white/60 font-medium">Upload your video</p>
                <p className="text-white/30 text-sm mt-1">MP4, MOV, AVI · Max 500MB</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="video/*" className="hidden" onChange={handleFileSelect} />
          </motion.div>

          {/* Caption Style */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Caption Style</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CAPTION_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setCaptionStyle(s.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    captionStyle === s.id
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  {/* Preview */}
                  <div
                    className="h-8 rounded mb-2 flex items-center justify-center text-xs font-bold px-2"
                    style={{ backgroundColor: s.bg !== 'transparent' ? s.bg : 'rgba(255,255,255,0.05)', color: s.color }}
                  >
                    Preview
                  </div>
                  <div className="text-sm font-medium text-white">{s.label}</div>
                  <div className="text-xs text-white/40 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Settings */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-4">Settings</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs text-white/40 block mb-2">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500"
                >
                  {LANGUAGES.map(l => (
                    <option key={l.code} value={l.code} className="bg-dark-800">{l.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/40 block mb-2">Font Size</label>
                <div className="grid grid-cols-4 gap-1">
                  {FONT_SIZES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setFontSize(s)}
                      className={`py-2 rounded-lg text-xs border transition-all ${
                        fontSize === s
                          ? 'border-orange-500 bg-orange-500/20 text-orange-400'
                          : 'border-white/10 text-white/50 hover:border-white/20'
                      }`}
                    >
                      {s.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { id: 'addEmojis', state: addEmojis, setter: setAddEmojis, label: 'Auto-add Emojis', desc: 'AI adds relevant emojis to captions' },
                { id: 'burnIn', state: burnIn, setter: setBurnIn, label: 'Burn-in Captions', desc: 'Bake captions directly into video', extra: '+3 credits' },
                { id: 'exportSRT', state: exportSRT, setter: setExportSRT, label: 'Export SRT File', desc: 'Download .srt subtitle file' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => opt.setter(!opt.state)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                    opt.state ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${opt.state ? 'bg-orange-500 border-orange-500' : 'border-white/20'}`}>
                      {opt.state && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{opt.label}</div>
                      <div className="text-xs text-white/40">{opt.desc}</div>
                    </div>
                  </div>
                  {opt.extra && <span className="text-xs text-white/40">{opt.extra}</span>}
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
            <h3 className="font-semibold text-white mb-4">Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Style</span>
                <span className="text-white">{CAPTION_STYLES.find(s=>s.id===captionStyle)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Language</span>
                <span className="text-white">{LANGUAGES.find(l=>l.code===language)?.label}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Burn-in</span>
                <span className={burnIn ? 'text-green-400' : 'text-white/30'}>{burnIn ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">SRT Export</span>
                <span className={exportSRT ? 'text-green-400' : 'text-white/30'}>{exportSRT ? 'Yes' : 'No'}</span>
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
              disabled={generating || (!videoUrl && !videoFile)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-semibold hover:shadow-lg hover:shadow-orange-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Processing...</>
              ) : (
                <><Subtitles className="w-5 h-5" />Generate Captions</>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
