'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Video, Calendar, Megaphone, Plus,
  FolderOpen, Inbox, BarChart2, Mic2, Link2, Users,
  CreditCard, Settings, ChevronLeft, ChevronRight,
  Sparkles, Palette, Zap,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { CreditBadge } from '../ui/credit-badge';
import { useAuthStore } from '../../store/auth.store';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { href: '/create', label: 'Create', icon: Plus, group: 'main', accent: true },
  { href: '/studio', label: 'AI Studio', icon: Sparkles, group: 'create' },
  { href: '/projects', label: 'Projects', icon: Video, group: 'create' },
  { href: '/assets', label: 'Assets', icon: FolderOpen, group: 'create' },
  { href: '/calendar', label: 'Calendar', icon: Calendar, group: 'social' },
  { href: '/campaigns', label: 'Campaigns', icon: Megaphone, group: 'social' },
  { href: '/inbox', label: 'Inbox', icon: Inbox, group: 'social' },
  { href: '/analytics', label: 'Analytics', icon: BarChart2, group: 'analytics' },
  { href: '/brand-voice', label: 'Brand Voice', icon: Mic2, group: 'brand' },
  { href: '/brand-kit', label: 'Brand Kit', icon: Palette, group: 'brand' },
  { href: '/integrations', label: 'Integrations', icon: Link2, group: 'settings' },
  { href: '/team', label: 'Team', icon: Users, group: 'settings' },
  { href: '/billing', label: 'Billing', icon: CreditCard, group: 'settings' },
  { href: '/settings', label: 'Settings', icon: Settings, group: 'settings' },
];

const GROUP_LABELS: Record<string, string> = {
  main: '',
  create: 'CREATE',
  social: 'SCHEDULE',
  analytics: 'INSIGHTS',
  brand: 'BRAND',
  settings: 'WORKSPACE',
};

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { currentTenant } = useAuthStore();

  const groups = NAV_ITEMS.reduce<Record<string, typeof NAV_ITEMS>>((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {});

  return (
    <motion.aside
      className="relative flex flex-col border-r border-white/5 bg-background/50 backdrop-blur-xl"
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Header */}
      <div className="flex h-16 items-center border-b border-white/5 px-4">
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div
              key="full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">AI Marketing OS</div>
                {currentTenant && (
                  <div className="truncate text-xs text-muted-foreground">{currentTenant.name}</div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600"
            >
              <Zap className="h-4 w-4 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group} className="mb-4">
            {!collapsed && GROUP_LABELS[group] && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50"
              >
                {GROUP_LABELS[group]}
              </motion.div>
            )}
            {items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    className={cn(
                      'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all',
                      'hover:bg-white/5',
                      isActive
                        ? 'bg-indigo-500/10 text-indigo-400'
                        : 'text-muted-foreground hover:text-foreground',
                      item.accent && !isActive && 'text-indigo-400 hover:text-indigo-300',
                      collapsed && 'justify-center px-0',
                    )}
                    whileHover={{ x: collapsed ? 0 : 2 }}
                    transition={{ duration: 0.15 }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 rounded-lg bg-indigo-500/10"
                        transition={{ duration: 0.2 }}
                      />
                    )}
                    <Icon className={cn('relative z-10 flex-shrink-0', collapsed ? 'h-5 w-5' : 'h-4 w-4')} />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          className="relative z-10 truncate font-medium"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Tooltip when collapsed */}
                    {collapsed && (
                      <div className="absolute left-full ml-2 hidden rounded-md bg-popover px-2 py-1 text-xs text-foreground shadow-lg group-hover:block whitespace-nowrap z-50 border border-border">
                        {item.label}
                      </div>
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Credit badge at bottom */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-white/5 p-4"
        >
          <CreditBadge />
        </motion.div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-background text-muted-foreground shadow-md hover:text-foreground transition-colors z-10"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </motion.aside>
  );
}
