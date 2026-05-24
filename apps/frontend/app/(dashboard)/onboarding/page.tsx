'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Building2, Globe, Target, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../../store/auth.store';
import { cn } from '../../../lib/utils';

const INDUSTRIES = [
  { id: 'ecommerce', label: 'E-Commerce', icon: '🛍️' },
  { id: 'food', label: 'Food & Beverage', icon: '🍽️' },
  { id: 'fashion', label: 'Fashion', icon: '👗' },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠' },
  { id: 'education', label: 'Education', icon: '📚' },
  { id: 'healthcare', label: 'Healthcare', icon: '🏥' },
  { id: 'fintech', label: 'Finance / Fintech', icon: '💰' },
  { id: 'tech', label: 'Technology / SaaS', icon: '💻' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { id: 'agency', label: 'Marketing Agency', icon: '📢' },
  { id: 'creator', label: 'Content Creator', icon: '✨' },
  { id: 'other', label: 'Other', icon: '🌐' },
];

const GOALS = [
  { id: 'brand-awareness', label: 'Brand Awareness', desc: 'Reach more people with your brand story', icon: '📣' },
  { id: 'product-videos', label: 'Product Videos', desc: 'Showcase products with AI-generated videos', icon: '📦' },
  { id: 'social-content', label: 'Social Media Content', desc: 'Create consistent content for all platforms', icon: '📱' },
  { id: 'ads', label: 'Paid Ads', desc: 'Create video ads that convert', icon: '🎯' },
  { id: 'regional-marketing', label: 'Regional Marketing', desc: 'Reach customers in their native language', icon: '🗣️' },
  { id: 'customer-education', label: 'Customer Education', desc: 'Explain your product or service', icon: '🎓' },
];

const TEAM_SIZES = ['Just me', '2-5', '6-20', '21-50', '50+'];

const STEPS = ['Industry', 'Goals', 'Team', 'Done'];

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [industry, setIndustry] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [teamSize, setTeamSize] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const firstName = user?.profile?.firstName ?? 'Creator';

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id].slice(0, 3),
    );
  };

  const handleFinish = async () => {
    setIsLoading(true);
    // Skip to dashboard — onboarding data can be sent to backend later
    await new Promise((r) => setTimeout(r, 600));
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-hero-gradient" />
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-64 w-64 rounded-full bg-indigo-600/5 blur-3xl" />

      <div className="relative w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-glow-lg">
              <Zap className="h-6 w-6 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome, <span className="gradient-text">{firstName}!</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Let's personalize your experience in 3 quick steps</p>
        </div>

        {/* Progress */}
        <div className="mb-8 flex items-center justify-center gap-0">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <div className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-all',
                i < step ? 'bg-indigo-600 text-white' : i === step ? 'bg-indigo-600 text-white shadow-glow' : 'bg-white/5 text-muted-foreground',
              )}>
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={cn('ml-2 text-xs hidden sm:block', i === step ? 'text-foreground font-medium' : 'text-muted-foreground')}>
                {label}
              </span>
              {i < STEPS.length - 1 && <div className={cn('mx-3 h-px w-8 sm:w-12', i < step ? 'bg-indigo-500/50' : 'bg-white/10')} />}
            </div>
          ))}
        </div>

        {/* Steps */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="step-0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="glass-card rounded-2xl p-6">
                <div className="mb-2 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-foreground">What's your industry?</h2>
                </div>
                <p className="mb-5 text-xs text-muted-foreground">We'll suggest relevant templates and content ideas.</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {INDUSTRIES.map((ind) => (
                    <button
                      key={ind.id}
                      onClick={() => setIndustry(ind.id)}
                      className={cn(
                        'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all',
                        industry === ind.id
                          ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                          : 'border-white/5 bg-white/[0.02] text-foreground hover:bg-white/5',
                      )}
                    >
                      <span className="text-xl">{ind.icon}</span>
                      <span className="text-[10px] font-medium leading-tight">{ind.label}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setStep(1)}
                  disabled={!industry}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 transition-all"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="glass-card rounded-2xl p-6">
                <div className="mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-foreground">What are your main goals?</h2>
                </div>
                <p className="mb-5 text-xs text-muted-foreground">Select up to 3 goals — we'll optimize your dashboard for them.</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {GOALS.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={cn(
                        'flex items-start gap-3 rounded-xl border p-3 text-left transition-all',
                        goals.includes(goal.id)
                          ? 'border-indigo-500/50 bg-indigo-500/10'
                          : 'border-white/5 bg-white/[0.02] hover:bg-white/5',
                      )}
                    >
                      <span className="text-lg flex-shrink-0 mt-0.5">{goal.icon}</span>
                      <div>
                        <div className={cn('text-xs font-semibold', goals.includes(goal.id) ? 'text-indigo-300' : 'text-foreground')}>
                          {goal.label}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{goal.desc}</div>
                      </div>
                      {goals.includes(goal.id) && (
                        <Check className="h-4 w-4 text-indigo-400 ml-auto flex-shrink-0 mt-0.5" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex gap-3">
                  <button onClick={() => setStep(0)} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-all">
                    Back
                  </button>
                  <button
                    onClick={() => setStep(2)}
                    disabled={goals.length === 0}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 transition-all"
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="glass-card rounded-2xl p-6">
                <div className="mb-2 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-foreground">How big is your team?</h2>
                </div>
                <p className="mb-5 text-xs text-muted-foreground">This helps us suggest the right plan for you.</p>
                <div className="flex flex-wrap gap-2">
                  {TEAM_SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => setTeamSize(size)}
                      className={cn(
                        'rounded-xl border px-5 py-3 text-sm font-medium transition-all',
                        teamSize === size
                          ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300'
                          : 'border-white/10 bg-white/[0.02] text-foreground hover:bg-white/5',
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex gap-3">
                  <button onClick={() => setStep(1)} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-all">
                    Back
                  </button>
                  <button
                    onClick={() => { setStep(3); handleFinish(); }}
                    disabled={!teamSize}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 transition-all"
                  >
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Let's Go! <ArrowRight className="h-4 w-4" /></>}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step-3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="glass-card rounded-2xl p-10 flex flex-col items-center text-center">
                <motion.div
                  className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5 }}
                >
                  <Check className="h-8 w-8 text-white" />
                </motion.div>
                <h2 className="text-xl font-bold text-foreground">You're all set!</h2>
                <p className="mt-2 text-sm text-muted-foreground">Taking you to your dashboard...</p>
                <Loader2 className="mt-4 h-5 w-5 animate-spin text-indigo-400" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          <button onClick={() => router.push('/dashboard')} className="hover:text-foreground transition-colors">
            Skip for now →
          </button>
        </p>
      </div>
    </div>
  );
}
