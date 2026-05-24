'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Mic, ChevronRight, Wand2, Loader2, Play, Pause,
  Download, Zap, AlertCircle, User2, Volume2,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const SPEAKING_STYLES = [
  { id: 'conversational', label: 'Conversational', desc: 'Natural, everyday speech' },
  { id: 'professional', label: 'Professional', desc: 'Formal business tone' },
  { id: 'energetic', label: 'Energetic', desc: 'High energy, enthusiastic' },
  { id: 'calm', label: 'Calm & Soothing', desc: 'Relaxed, meditative tone' },
  { id: 'news', label: 'Newscast', desc: 'Authoritative reporting style' },
  { id: 'storytelling', label: 'Storytelling', desc: 'Dramatic narrative voice' },
];

const SPEEDS = [
  { value: 0.75, label: '0.75x' },
  { value: 1.0, label: '1x' },
  { value: 1.25, label: '1.25x' },
  { value: 1.5, label: '1.5x' },
];

export default function VoiceoverStudioPage() {
  const router = useRouter();
  const [voices, setVoices] = useState<any[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [script, setScript] = useState('');
  const [style, setStyle] = useState('conversational');
  const [speed, setSpeed] = useState(1.0);
  const [language, setLanguage] = useState('hi');
  const [generating, setGenerating] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    api.voices.list({ type: 'TEXT_TO_SPEECH' }).then((res: any) => {
      setVoices(res.data?.voices ?? res.voices ?? []);
    }).catch(() => {});
  }, []);

  const wordCount = script.trim() ? script.trim().split(/\s+/).length : 0;
  const estimatedSeconds = Math.round(wordCount / (speed * 2.5));
  const credits = Math.max(1, Math.ceil(wordCount / 50));

  const handleGenerate = async () => {
    if (!script.trim()) { toast.error('Enter a script'); return; }
    if (!selectedVoice) { toast.error('Select a voice'); return; }
    setGenerating(true);
    setError('');
    try {
      const res: any = await api.projects.create({
        title: `Voiceover - ${new Date().toLocaleDateString()}`,
        type: 'VOICEOVER',
        script,
        language,
        voiceId: selectedVoice,
        style,
        speed,
      });
      const projectId = res.data?.id;
      await api.projects.generateVideo(projectId, { type: 'voiceover' });
      toast.success('Voiceover generation started!');
      router.push(`/projects/${projectId}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !resultUrl) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-2 text-sm text-white/40 mb-4">
          <span className="hover:text-white cursor-pointer" onClick={() => router.push('/studio')}>Studio</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-white">Voiceover</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
            <Mic className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Voiceover</h1>
            <p className="text-white/50 text-sm">Convert text to natural-sounding voice in 13+ Indian languages</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Script */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-white/70">Script / Text</label>
              <span className="text-xs text-white/40">{wordCount} words · ~{estimatedSeconds}s</span>
            </div>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={10}
              placeholder="Type or paste your script here. Supports Hindi, Tamil, Telugu, Marathi, Bengali, Gujarati, Kannada, Punjabi, Malayalam, and more..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-colors resize-none text-sm leading-relaxed"
            />
          </motion.div>

          {/* Speaking Style */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-3">Speaking Style</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {SPEAKING_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    style === s.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-sm font-medium text-white">{s.label}</div>
                  <div className="text-xs text-white/40 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Speed + Language */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-6">
              <label className="block text-sm font-medium text-white/70 mb-3">Speaking Speed</label>
              <div className="grid grid-cols-4 gap-2">
                {SPEEDS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setSpeed(s.value)}
                    className={`py-2 rounded-lg text-sm border transition-all ${
                      speed === s.value
                        ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                        : 'border-white/10 text-white/60 hover:border-white/20'
                    }`}
                  >
                    {s.label}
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
                <option value="hi" className="bg-dark-800">Hindi</option>
                <option value="en" className="bg-dark-800">English</option>
                <option value="ta" className="bg-dark-800">Tamil</option>
                <option value="te" className="bg-dark-800">Telugu</option>
                <option value="mr" className="bg-dark-800">Marathi</option>
                <option value="bn" className="bg-dark-800">Bengali</option>
                <option value="gu" className="bg-dark-800">Gujarati</option>
                <option value="kn" className="bg-dark-800">Kannada</option>
              </select>
            </div>
          </motion.div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>

        {/* Right — Voice Picker + Summary */}
        <div className="space-y-4">
          {/* Voice Picker */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-6">
            <label className="block text-sm font-medium text-white/70 mb-3">Select Voice</label>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {voices.length === 0 ? (
                <div className="text-center py-8 text-white/30 text-sm">
                  <Volume2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  Loading voices...
                </div>
              ) : voices.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVoice(v.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    selectedVoice === v.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                    <User2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{v.name}</div>
                    <div className="text-xs text-white/40">
                      {v.language} · {v.gender}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Summary */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-6">
            <h3 className="font-semibold text-white mb-4">Summary</h3>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Words</span>
                <span className="text-white">{wordCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Duration</span>
                <span className="text-white">~{estimatedSeconds}s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Style</span>
                <span className="text-white capitalize">{style}</span>
              </div>
            </div>
            <div className="border-t border-white/10 pt-4 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Credits</span>
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="text-xl font-bold text-white">{credits}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={generating || !script.trim() || !selectedVoice}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {generating ? (
                <><Loader2 className="w-5 h-5 animate-spin" />Generating...</>
              ) : (
                <><Mic className="w-5 h-5" />Generate Voiceover</>
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {resultUrl && (
        <audio ref={audioRef} src={resultUrl} onEnded={() => setPlaying(false)} />
      )}
    </div>
  );
}
