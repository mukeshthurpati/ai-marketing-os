'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Users, UserPlus, Mail, Shield, Trash2, Loader2,
  Crown, MoreHorizontal, CheckCircle, Clock, AlertCircle,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import { useAuthStore } from '../../../store/auth.store';
import api from '../../../lib/api';
import { formatRelativeTime, cn } from '../../../lib/utils';

const inviteSchema = z.object({
  email: z.string().email('Enter a valid email'),
  role: z.enum(['TENANT_ADMIN', 'EDITOR', 'VIEWER']),
});
type InviteForm = z.infer<typeof inviteSchema>;

const ROLES = [
  { id: 'TENANT_ADMIN', label: 'Admin', desc: 'Can manage workspace settings and all content', icon: '🔑', color: 'text-yellow-400' },
  { id: 'EDITOR', label: 'Editor', desc: 'Can create and edit content, cannot manage settings', icon: '✏️', color: 'text-indigo-400' },
  { id: 'VIEWER', label: 'Viewer', desc: 'Can view content and analytics only', icon: '👁️', color: 'text-muted-foreground' },
];

const ROLE_COLORS: Record<string, string> = {
  TENANT_OWNER: 'text-purple-400 bg-purple-500/10',
  TENANT_ADMIN: 'text-yellow-400 bg-yellow-500/10',
  EDITOR: 'text-indigo-400 bg-indigo-500/10',
  VIEWER: 'text-muted-foreground bg-white/5',
};

const ROLE_LABELS: Record<string, string> = {
  TENANT_OWNER: 'Owner',
  TENANT_ADMIN: 'Admin',
  EDITOR: 'Editor',
  VIEWER: 'Viewer',
};

export default function TeamPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['team-members'],
    queryFn: () => api.tenants.members() as any,
    staleTime: 30000,
  });

  const members: any[] = (data as any)?.data?.members ?? [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'EDITOR' },
  });

  const onInvite = async (formData: InviteForm) => {
    setIsInviting(true);
    try {
      await api.tenants.invite(formData);
      toast.success(`Invitation sent to ${formData.email}`);
      reset();
      setShowInvite(false);
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemove = async (memberId: string, email: string) => {
    if (!confirm(`Remove ${email} from your workspace?`)) return;
    setRemovingId(memberId);
    try {
      await api.tenants.removeMember(memberId);
      toast.success('Member removed');
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove member');
    } finally {
      setRemovingId(null);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      await api.tenants.updateMemberRole(memberId, { role: newRole });
      toast.success('Role updated');
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update role');
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Team</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {members.length} member{members.length !== 1 ? 's' : ''} in your workspace
            </p>
          </div>
          <motion.button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <UserPlus className="h-4 w-4" />
            Invite Member
          </motion.button>
        </div>

        {/* Invite form */}
        {showInvite && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <GlassCard>
              <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Mail className="h-4 w-4 text-indigo-400" />
                Invite a Team Member
              </h2>
              <form onSubmit={handleSubmit(onInvite)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Email Address</label>
                    <input
                      {...register('email')}
                      type="email"
                      placeholder="colleague@company.com"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">Role</label>
                    <select
                      {...register('role')}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    >
                      {ROLES.map((r) => (
                        <option key={r.id} value={r.id} className="bg-background">{r.label} — {r.desc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={isInviting}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
                  >
                    {isInviting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                    Send Invitation
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInvite(false)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}

        {/* Role legend */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {ROLES.map((role) => (
            <div key={role.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <div className={cn('mb-1 flex items-center gap-2 text-xs font-semibold', role.color)}>
                <span>{role.icon}</span>
                {role.label}
              </div>
              <p className="text-[10px] text-muted-foreground">{role.desc}</p>
            </div>
          ))}
        </div>

        {/* Members list */}
        <GlassCard className="p-0 overflow-hidden">
          <div className="border-b border-white/5 px-5 py-3">
            <h2 className="text-sm font-semibold text-foreground">Members</h2>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : members.length > 0 ? (
            <div className="divide-y divide-white/5">
              {members.map((member) => {
                const isCurrentUser = member.user?.id === user?.id;
                const isOwner = member.role === 'TENANT_OWNER';
                return (
                  <motion.div
                    key={member.id}
                    className="flex items-center gap-4 px-5 py-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {/* Avatar */}
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
                      {member.user?.profile?.firstName?.[0] ?? member.user?.email?.[0]?.toUpperCase() ?? '?'}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground truncate">
                          {member.user?.profile?.firstName
                            ? `${member.user.profile.firstName} ${member.user.profile.lastName ?? ''}`
                            : member.user?.email}
                        </span>
                        {isCurrentUser && (
                          <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400">You</span>
                        )}
                        {isOwner && <Crown className="h-3.5 w-3.5 text-yellow-400 flex-shrink-0" />}
                      </div>
                      <div className="text-xs text-muted-foreground">{member.user?.email}</div>
                      <div className="mt-0.5 text-[10px] text-muted-foreground/60">
                        Joined {formatRelativeTime(member.joinedAt)}
                      </div>
                    </div>

                    {/* Role selector */}
                    {!isOwner && !isCurrentUser ? (
                      <select
                        defaultValue={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        className={cn(
                          'rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium outline-none transition-all',
                          ROLE_COLORS[member.role] ?? 'text-muted-foreground',
                        )}
                      >
                        {ROLES.map((r) => (
                          <option key={r.id} value={r.id} className="bg-background text-foreground">{r.label}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={cn('rounded-lg px-2.5 py-1 text-xs font-medium', ROLE_COLORS[member.role] ?? 'text-muted-foreground')}>
                        {ROLE_LABELS[member.role] ?? member.role}
                      </span>
                    )}

                    {/* Remove */}
                    {!isOwner && !isCurrentUser && (
                      <button
                        onClick={() => handleRemove(member.id, member.user?.email)}
                        disabled={removingId === member.id}
                        className="flex-shrink-0 rounded-lg p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                      >
                        {removingId === member.id
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : <Trash2 className="h-4 w-4" />
                        }
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12 text-center">
              <Users className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No team members yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Invite colleagues to collaborate</p>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
