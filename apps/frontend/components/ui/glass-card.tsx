'use client';
import { forwardRef } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  glowColor?: 'purple' | 'blue' | 'green' | 'pink';
  hover?: boolean;
  animate?: boolean;
  motionProps?: MotionProps;
}

const glowColors = {
  purple: 'hover:shadow-[0_0_24px_rgba(168,85,247,0.2)] hover:border-purple-500/20',
  blue: 'hover:shadow-[0_0_24px_rgba(59,130,246,0.2)] hover:border-blue-500/20',
  green: 'hover:shadow-[0_0_24px_rgba(16,185,129,0.2)] hover:border-green-500/20',
  pink: 'hover:shadow-[0_0_24px_rgba(236,72,153,0.2)] hover:border-pink-500/20',
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className, glow = true, glowColor = 'purple', hover = true, animate = false, motionProps, ...props }, ref) => {
    const classes = cn(
      'glass-card rounded-xl p-4 transition-all duration-300',
      hover && 'cursor-default',
      glow && glowColors[glowColor],
      className,
    );

    if (animate) {
      return (
        <motion.div
          ref={ref}
          className={classes}
          whileHover={hover ? { y: -2, scale: 1.005 } : undefined}
          {...motionProps}
          {...(props as any)}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div ref={ref} className={classes} {...props}>
        {children}
      </div>
    );
  },
);
GlassCard.displayName = 'GlassCard';
