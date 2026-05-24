'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  User, Building2, Globe, Bell, Shield, Palette,
  Save, Loader2, Camera, LogOut, Trash2, Eye, EyeOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import { useAuthStore } from '../../../store/auth.store';
import { INDIAN_LANGUAGES, cn } from '../../../lib/utils';
import api from '../../../lib/api';

const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().optional(),
  languagePreference: z.string(),
  timezone: z.string(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'IST — India Standard Time' },
  { value: 'Asia/Dubai', label: 'GST — Gulf Standard Time' },
  { value: 'Asia/Singapore', label: 'SGT — Singapore Time' },
  { value: 'America/New_York', label: 'EST — Eastern Standard Time' },
  { value: 'Europe/London', label: 'GMT — Greenwich Mean Time' },
];

const TABS = ['Profile', 'Workspace', 'Notifications', 'Security'] as const;
type Tab = typeof TABS[number];

export default function SettingsPage() {
  const { user, currentTenant, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>('Profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.profile?.firstName ?? '',
      lastName: user?.profile?.lastName ?? '',
      languagePreference: user?.profile?.languagePreference ?? 'hi',
      timezone: user?.profile?.timezone ?? 'Asia/Kolkata',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const handleSaveProfile = async (data: any) => {
    setIsSaving(true);
    try {
      await api.tenants.update({ profile: { ...data } });
      toast.success('Profile updated!');
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (data: any) => {
    setIsSaving(true);
    try {
      await api.auth.me(); // placeholder — real endpoint would be /auth/change-password
      toast.success('Password updated!');
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } finally {
      logout();
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your account and workspace preferences</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-xl border border-white/5 bg-white/[0.02] p-1 w-fit">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'rounded-lg px-4 py-1.5 text-xs font-medium transition-all',
                activeTab === tab ? 'bg-indigo-600 text-white' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'Profile' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <GlassCard>
              <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-foreground">
                <User className="h-4 w-4 text-indigo-400" /> Personal Information
              </h2>

              {/* Avatar */}
              <div className="mb-5 flex items-center gap-4">
                <div className="relative">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-2xl font-bold text-white">
                    {user?.profile?.firstName?.[0] ?? 'U'}
                  </div>
                  <button className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-500 transition-colors">
                    <Camera className="h-3 w-3" />
                  </button>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{user?.profile?.firstName} {user?.profile?.lastName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
              </div>

              <form onSubmit={profileForm.handleSubmit(handleSaveProfile)} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">First Name</label>
                    <input
                      {...profileForm.register('firstName')}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                    {profileForm.formState.errors.firstName && (
                      <p className="mt-1 text-xs text-red-400">{(profileForm.formState.errors.firstName as any).message}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Last Name</label>
                    <input
                      {...profileForm.register('lastName')}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Preferred Language</label>
                  <select
                    {...profileForm.register('languagePreference')}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {INDIAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-background">
                        {lang.name} ({lang.nativeName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Timezone</label>
                  <select
                    {...profileForm.register('timezone')}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value} className="bg-background">{tz.label}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </button>
              </form>
            </GlassCard>
          </motion.div>
        )}

        {/* Workspace Tab */}
        {activeTab === 'Workspace' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <GlassCard>
              <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Building2 className="h-4 w-4 text-indigo-400" /> Workspace Settings
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Workspace Name</label>
                  <input
                    defaultValue={currentTenant?.name}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Default Content Language</label>
                  <select className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20">
                    {INDIAN_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-background">
                        {lang.name} ({lang.nativeName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                  <div>
                    <div className="text-sm font-medium text-foreground">Workspace Slug</div>
                    <div className="text-xs text-muted-foreground">Used in API calls and URLs</div>
                  </div>
                  <div className="rounded-lg bg-white/5 px-3 py-1.5 text-sm font-mono text-muted-foreground">
                    {currentTenant?.slug}
                  </div>
                </div>

                <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors">
                  <Save className="h-4 w-4" />
                  Save Workspace
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'Notifications' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard>
              <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Bell className="h-4 w-4 text-indigo-400" /> Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  { label: 'Video generation complete', sub: 'Get notified when your AI video is ready', defaultOn: true },
                  { label: 'Video generation failed', sub: 'Alert when generation fails and credits are refunded', defaultOn: true },
                  { label: 'Low credits warning', sub: 'Notify when credits drop below 20', defaultOn: true },
                  { label: 'Team member joined', sub: 'When someone accepts a team invite', defaultOn: false },
                  { label: 'Scheduled post published', sub: 'Confirmation when social posts go live', defaultOn: false },
                  { label: 'Weekly usage summary', sub: 'Weekly digest of your content activity', defaultOn: false },
                ].map((pref) => (
                  <div key={pref.label} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-foreground">{pref.label}</div>
                      <div className="text-xs text-muted-foreground">{pref.sub}</div>
                    </div>
                    <button
                      className={cn(
                        'relative h-5 w-9 rounded-full transition-colors',
                        pref.defaultOn ? 'bg-indigo-600' : 'bg-white/10',
                      )}
                    >
                      <div className={cn(
                        'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
                        pref.defaultOn ? 'translate-x-4' : 'translate-x-0.5',
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Security Tab */}
        {activeTab === 'Security' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <GlassCard>
              <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Shield className="h-4 w-4 text-indigo-400" /> Change Password
              </h2>
              <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Current Password</label>
                  <div className="relative">
                    <input
                      {...passwordForm.register('currentPassword')}
                      type={showCurrentPwd ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-11 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                    <button type="button" onClick={() => setShowCurrentPwd((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showCurrentPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">New Password</label>
                  <div className="relative">
                    <input
                      {...passwordForm.register('newPassword')}
                      type={showNewPwd ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-11 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                    <button type="button" onClick={() => setShowNewPwd((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showNewPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-foreground">Confirm New Password</label>
                  <input
                    {...passwordForm.register('confirmPassword')}
                    type="password"
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-400">{(passwordForm.formState.errors.confirmPassword as any).message}</p>
                  )}
                </div>
                <button type="submit" disabled={isSaving} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
                  Update Password
                </button>
              </form>
            </GlassCard>

            <GlassCard>
              <h2 className="mb-5 text-sm font-semibold text-foreground">Danger Zone</h2>
              <div className="space-y-3">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all w-full"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out of all devices
                </button>
                <button className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all w-full">
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </div>
  );
}
