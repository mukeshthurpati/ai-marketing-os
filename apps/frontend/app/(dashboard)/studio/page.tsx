'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useCredits } from '../../../hooks/use-credits';

const STUDIO_TOOLS = [
  {
    id: 'avatar',
    label: 'Avatar Video',
    description: 'Create talking-head videos with AI avatars in any Indian language',
    icon: '👤',
    href: '/studio/avatar',
    gradient: 'from-indigo-600 to-purple-600',
    cost: '10 credits / min',
    badge: 'Popular',
    features: ['13+ languages', 'Custom avatars', 'Lip sync'],
  },
  {
    id: 'reels',
    label: 'Short Reels',
    description: 'AI-generated short-form videos for Reels, Shorts, and TikTok',
    icon: '📱',
    href: '/studio/reels',
    gradient: 'from-pink-600 to-orange-500',
    cost: '15 credits',
    badge: null,
    features: ['9:16 format', 'Auto captions', 'Trending music'],
  },
  {
    id: 'voiceover',
    label: 'Voiceover',
    description: 'Generate natural-sounding voiceovers in 13+ Indian languages',
    icon: '🎙️',
    href: '/studio/voiceover',
    gradient: 'from-green-600 to-teal-500',
    cost: '5 credits / min',
    badge: null,
    features: ['20+ voices', 'Clone voice', 'SSML support'],
  },
  {
    id: 'dubbing',
    label: 'Dubbing & Translation',
    description: 'Translate and dub your existing videos into other languages',
    icon: '🌐',
    href: '/studio/dubbing',
    gradient: 'from-blue-600 to-cyan-500',
    cost: '8 credits / min',
    badge: 'New',
    features: ['Video translation', 'Lip sync', '10+ languages'],
  },
  {
    id: 'captions',
    label: 'Auto Captions',
    description: 'Generate accurate subtitles and captions for your videos',
    icon: '💬',
    href: '/studio/captions',
    gradient: 'from-purple-600 to-pink-500',
    cost: '3 credits',
    badge: null,
    features: ['Burn-in subtitles', 'SRT export', 'Style editor'],
  },
  {
    id: 'thumbnails',
    label: 'AI Thumbnails',
    description: 'Generate eye-catching thumbnails with AI for higher CTR',
    icon: '🖼️',
    href: '/studio/thumbnails',
    gradient: 'from-orange-500 to-yellow-500',
    cost: '3 credits',
    badge: null,
    features: ['Multiple styles', 'Brand kit', 'A/B variants'],
  },
];

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

export default function StudioPage() {
  const { available } = useCredits();

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <motion.div className="mb-8" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">
          AI <span className="gradient-text">Studio</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a tool to create AI-powered content for your brand
        </p>
      </motion.div>

      {/* Credit indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-6 flex items-center gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-4 py-2.5 w-fit"
      >
        <Zap className="h-4 w-4 text-indigo-400" />
        <span className="text-sm text-indigo-300 font-medium">{available.toLocaleString()} credits available</span>
      </motion.div>

      {/* Tools grid */}
      <motion.div
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {STUDIO_TOOLS.map((tool) => (
          <motion.div key={tool.id} variants={item}>
            <Link href={tool.href}>
              <motion.div
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-5 transition-all hover:border-white/10 hover:bg-white/[0.04] cursor-pointer h-full"
                whileHover={{ y: -2 }}
              >
                {/* Badge */}
                {tool.badge && (
                  <div className="absolute right-4 top-4">
                    <span className={`rounded-full bg-gradient-to-r ${tool.gradient} px-2.5 py-0.5 text-[10px] font-bold text-white`}>
                      {tool.badge}
                    </span>
                  </div>
                )}

                {/* Icon */}
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} text-2xl shadow-lg`}>
                  {tool.icon}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="mb-1 font-semibold text-foreground">{tool.label}</h3>
                  <p className="mb-4 text-xs text-muted-foreground leading-relaxed">{tool.description}</p>

                  {/* Features */}
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {tool.features.map((f) => (
                      <span key={f} className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cost + CTA */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Zap className="h-3 w-3 text-indigo-400" />
                    {tool.cost}
                  </div>
                  <div className={`flex items-center gap-1.5 rounded-lg bg-gradient-to-r ${tool.gradient} px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100`}>
                    Open Studio →
                  </div>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
