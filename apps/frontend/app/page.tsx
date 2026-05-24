import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Marketing OS — India\'s AI Video & Marketing Platform',
  description: 'Create AI avatar videos, schedule social posts, manage leads — all in one platform. Built for Indian businesses in 13+ languages.',
};

const FEATURES = [
  { icon: '🎬', title: 'Avatar Videos', desc: 'Create talking-head AI videos in Hindi, Tamil, Telugu, and 10+ more languages' },
  { icon: '📱', title: 'Social Scheduler', desc: 'Schedule posts to Instagram, YouTube, LinkedIn, and 7 other platforms' },
  { icon: '💬', title: 'Marketing CRM', desc: 'Manage leads, unified inbox, and automated follow-ups' },
  { icon: '🎙️', title: 'AI Voiceover', desc: 'Generate natural voiceovers in 13+ Indian languages with 20+ voices' },
  { icon: '🌐', title: 'Auto Dubbing', desc: 'Translate and dub your videos into regional languages automatically' },
  { icon: '📊', title: 'Analytics', desc: 'Track content performance across all platforms in one dashboard' },
];

const PLANS = [
  { name: 'Starter', price: '₹1,999', period: '/mo', credits: '500', highlight: false },
  { name: 'Creator', price: '₹4,999', period: '/mo', credits: '2,000', highlight: true },
  { name: 'Business', price: '₹9,999', period: '/mo', credits: '5,000', highlight: false },
];

const TESTIMONIALS = [
  { name: 'Rahul Sharma', role: 'Founder, StyleIndia', text: 'We create 50+ videos a month in Hindi and Tamil. AI Marketing OS cut our production time by 80%.' },
  { name: 'Priya Nair', role: 'Marketing Head, TechKerala', text: 'The regional language support is incredible. Our Malayalam campaigns now convert 3x better.' },
  { name: 'Vijay Reddy', role: 'CEO, HyderabadEats', text: 'From content creation to scheduling — everything in one place. Our team of 3 now does the work of 15.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <span className="text-sm text-white font-bold">⚡</span>
            </div>
            <span className="font-bold text-foreground text-sm">AI Marketing OS</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register">
              <button className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-purple-500 transition-all">
                Start Free Trial
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 text-center">
        <div className="pointer-events-none absolute inset-0 bg-hero-gradient" />
        <div className="pointer-events-none absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-400">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
            India's #1 AI Marketing Platform
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Create AI Videos in{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Hindi, Tamil, Telugu
            </span>{' '}
            and 10+ Languages
          </h1>

          <p className="mb-8 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
            AI avatar videos, social media scheduling, voiceovers, and CRM — everything Indian businesses need to grow, in one platform.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register">
              <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all">
                ⚡ Start Free — 50 Credits
              </button>
            </Link>
            <Link href="/login">
              <button className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-8 py-3.5 text-base font-semibold text-foreground hover:bg-white/10 transition-all">
                Watch Demo →
              </button>
            </Link>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">No credit card required · 50 free credits · Cancel anytime</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground">Everything You Need</h2>
            <p className="mt-2 text-muted-foreground">Built for Indian businesses and creators</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 hover:border-white/10 hover:bg-white/[0.04] transition-all">
                <div className="mb-3 text-3xl">{f.icon}</div>
                <h3 className="mb-1 font-semibold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Language highlight */}
      <section className="px-6 py-16 bg-gradient-to-r from-indigo-950/30 to-purple-950/30 border-y border-white/5">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-4 text-2xl font-bold text-foreground">India-First, Built for Bharat</h2>
          <p className="mb-8 text-muted-foreground">Create content in the language your customers actually speak</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['हिंदी', 'தமிழ்', 'తెలుగు', 'ಕನ್ನಡ', 'മലയാളം', 'मराठी', 'ગુજરાતી', 'বাংলা', 'ਪੰਜਾਬੀ', 'English', 'Hinglish', 'Tanglish'].map((lang) => (
              <span key={lang} className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-sm font-medium text-indigo-300">
                {lang}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground">Simple Pricing</h2>
            <p className="mt-2 text-muted-foreground">Start free, scale as you grow</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {PLANS.map((plan) => (
              <div key={plan.name} className={`relative rounded-2xl border p-6 ${plan.highlight ? 'border-indigo-500/40 bg-indigo-500/5' : 'border-white/5 bg-white/[0.02]'}`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1 text-[10px] font-bold text-white">POPULAR</span>
                  </div>
                )}
                <div className="mb-1 font-semibold text-foreground">{plan.name}</div>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <div className="mb-5 text-sm text-muted-foreground">{plan.credits} credits/month</div>
                <Link href="/register">
                  <button className={`w-full rounded-xl py-2.5 text-sm font-semibold transition-all ${plan.highlight ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500' : 'border border-white/10 bg-white/5 text-foreground hover:bg-white/10'}`}>
                    Get Started
                  </button>
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Free trial available · No credit card required ·{' '}
            <Link href="/register" className="text-indigo-400 hover:text-indigo-300">Start with 50 free credits →</Link>
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-6 py-20 bg-gradient-to-b from-transparent to-indigo-950/20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground">Trusted by 1,000+ Indian Businesses</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
                <p className="mb-4 text-sm text-muted-foreground leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-foreground">{t.name}</div>
                    <div className="text-[10px] text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="mb-4 text-3xl font-bold text-foreground">
            Start Creating AI Content{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Today</span>
          </h2>
          <p className="mb-8 text-muted-foreground">Join 1,000+ businesses using AI Marketing OS to grow faster</p>
          <Link href="/register">
            <button className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-10 py-4 text-base font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all">
              ⚡ Start Free Trial — 50 Credits
            </button>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">No credit card required</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8">
        <div className="mx-auto max-w-6xl flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <span className="text-xs text-white font-bold">⚡</span>
            </div>
            <span className="text-sm font-semibold text-foreground">AI Marketing OS</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <a href="/terms" className="hover:text-foreground">Terms</a>
            <a href="/privacy" className="hover:text-foreground">Privacy</a>
            <a href="/support" className="hover:text-foreground">Support</a>
          </div>
          <p className="text-xs text-muted-foreground">© 2024 AI Marketing OS. Made in India 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
}
