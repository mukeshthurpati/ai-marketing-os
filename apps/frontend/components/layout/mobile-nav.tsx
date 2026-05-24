'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Plus, Video, Calendar, BarChart2,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const MOBILE_NAV = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: Video },
  { href: '/create', label: 'Create', icon: Plus, accent: true },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/analytics', label: 'Analytics', icon: BarChart2 },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 md:hidden border-t border-white/5 bg-background/90 backdrop-blur-xl">
      <div className="flex items-center justify-around px-2 py-2">
        {MOBILE_NAV.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div className={cn(
                'flex flex-col items-center gap-0.5 rounded-xl py-2 px-1 transition-all',
                isActive ? 'text-indigo-400' : 'text-muted-foreground',
              )}>
                {item.accent ? (
                  <motion.div
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 shadow-glow"
                    whileTap={{ scale: 0.9 }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </motion.div>
                ) : (
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {isActive && (
                      <motion.div
                        layoutId="mobileActiveTab"
                        className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-indigo-400"
                        transition={{ duration: 0.2 }}
                      />
                    )}
                  </div>
                )}
                {!item.accent && (
                  <span className="text-[9px] font-medium">{item.label}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
