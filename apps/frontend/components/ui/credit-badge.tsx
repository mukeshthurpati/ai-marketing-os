'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, AlertTriangle } from 'lucide-react';
import { useCredits } from '../../hooks/use-credits';
import { cn } from '../../lib/utils';

interface CreditBadgeProps {
  compact?: boolean;
  showWarning?: boolean;
}

export function CreditBadge({ compact = false, showWarning = true }: CreditBadgeProps) {
  const { available, isLow, isEmpty, isLoading } = useCredits();

  if (isLoading) {
    return (
      <div className={cn('shimmer rounded-full', compact ? 'h-6 w-16' : 'h-8 w-24')} />
    );
  }

  const color = isEmpty
    ? 'text-red-400 border-red-500/30 bg-red-500/10'
    : isLow
    ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10 credit-warning'
    : 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';

  return (
    <motion.div
      className={cn(
        'flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-all',
        color,
        compact ? 'text-xs px-2 py-0.5' : '',
      )}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <AnimatePresence mode="wait">
        {isEmpty || isLow ? (
          <motion.div key="warn" initial={{ rotate: -10 }} animate={{ rotate: 0 }}>
            <AlertTriangle className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          </motion.div>
        ) : (
          <motion.div key="zap" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
            <Zap className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.span
        key={available}
        initial={{ y: -4, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="tabular-nums"
      >
        {available.toLocaleString()}
      </motion.span>
      {!compact && <span className="text-current/60">credits</span>}
    </motion.div>
  );
}

// Full credit status display for billing page
export function CreditStatusBar() {
  const { available, reserved, total, usagePercent, isLow, isEmpty } = useCredits();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Credits used</span>
        <span className="font-medium">{(total - available - reserved).toLocaleString()} / {total.toLocaleString()}</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className={cn(
            'h-full rounded-full transition-colors',
            isEmpty ? 'bg-red-500' : isLow ? 'bg-yellow-500' : 'bg-indigo-500',
          )}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(usagePercent, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{available.toLocaleString()} available</span>
        {reserved > 0 && <span>{reserved.toLocaleString()} reserved</span>}
      </div>
    </div>
  );
}
