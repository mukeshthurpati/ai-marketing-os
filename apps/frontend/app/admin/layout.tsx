'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Building2, CreditCard,
  BarChart2, Settings, Zap, Shield, AlertTriangle,
  Server, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { cn } from '../../lib/utils';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/tenants', label: 'Tenants', icon: Building2 },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/credits', label: 'Credits', icon: Zap },
  { href: '/admin/revenue', label: 'Revenue', icon: CreditCard },
  { href: '/admin/ai-costs', label: 'AI Costs', icon: Server },
  { href: '/admin/logs', label: 'Logs', icon: AlertTriangle },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.systemRole !== 'SUPER_ADMIN')) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 animate-pulse" />
      </div>
    );
  }

  if (!isAuthenticated || user?.systemRole !== 'SUPER_ADMIN') return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Admin Sidebar */}
      <aside className="flex w-56 flex-col border-r border-white/5 bg-background/80 backdrop-blur-xl">
        {/* Logo */}
        <div className="flex h-14 items-center gap-2 border-b border-white/5 px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-xs font-bold text-foreground">Admin Panel</div>
            <div className="text-[10px] text-muted-foreground">Super Admin</div>
          </div>
        </div>

        {/* Back to app */}
        <div className="border-b border-white/5 px-2 py-2">
          <Link href="/dashboard">
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
              <ChevronRight className="h-3.5 w-3.5 rotate-180" />
              Back to App
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {ADMIN_NAV.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all mb-0.5',
                  isActive
                    ? 'bg-red-500/10 text-red-400'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5',
                )}>
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-white/5 p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-xs font-bold text-white">
              {user?.profile?.firstName?.[0] ?? 'A'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-foreground truncate">{user?.profile?.firstName}</div>
              <div className="text-[10px] text-muted-foreground">Super Admin</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <motion.div
          className="flex-1 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
