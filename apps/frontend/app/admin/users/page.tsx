'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Search, Loader2, AlertCircle, RefreshCw,
  ChevronLeft, ChevronRight, Shield, ShieldCheck, User2,
  Building2, Calendar, CheckCircle, XCircle, Mail,
} from 'lucide-react';
import api from '@/lib/api';

const ROLE_CONFIG: Record<string, { label: string; class: string; icon: typeof User2 }> = {
  SUPER_ADMIN: { label: 'Super Admin', class: 'text-red-400 bg-red-500/20', icon: ShieldCheck },
  TENANT_OWNER: { label: 'Owner', class: 'text-yellow-400 bg-yellow-500/20', icon: Shield },
  TENANT_ADMIN: { label: 'Admin', class: 'text-orange-400 bg-orange-500/20', icon: Shield },
  EDITOR: { label: 'Editor', class: 'text-blue-400 bg-blue-500/20', icon: User2 },
  VIEWER: { label: 'Viewer', class: 'text-white/50 bg-white/10', icon: User2 },
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const LIMIT = 20;

  useEffect(() => {
    loadUsers();
  }, [page, search]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res: any = await api.admin.users({ page, limit: LIMIT, search: search || undefined });
      setUsers(res.data?.users ?? []);
      setTotal(res.data?.total ?? 0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-white/40 text-sm mt-0.5">{total.toLocaleString()} registered users</p>
        </div>
        <button onClick={loadUsers} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass-card p-4 mb-6 flex items-center gap-3">
        <Search className="w-4 h-4 text-white/40" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name or email..."
          className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none"
        />
      </motion.div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-red-400" />
        </div>
      ) : (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="glass-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3">User</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden md:table-cell">Organization</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden lg:table-cell">Role</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden xl:table-cell">Joined</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden xl:table-cell">Last Login</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => {
                  const roleMeta = ROLE_CONFIG[user.systemRole ?? user.role] ?? ROLE_CONFIG.VIEWER;
                  const RoleIcon = roleMeta.icon;
                  return (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                              {(user.profile?.firstName ?? user.email)?.[0]?.toUpperCase() ?? 'U'}
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-white">
                              {user.profile?.firstName
                                ? `${user.profile.firstName} ${user.profile.lastName ?? ''}`.trim()
                                : user.email}
                            </div>
                            <div className="text-xs text-white/30 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <div className="flex items-center gap-1 text-sm text-white/60">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>{user.tenants?.[0]?.tenant?.name ?? '—'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className={`text-xs px-2 py-1 rounded-lg font-medium flex items-center gap-1 w-fit ${roleMeta.class}`}>
                          <RoleIcon className="w-3 h-3" />
                          {roleMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        <div className="flex items-center gap-1 text-sm text-white/40">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{new Date(user.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        <span className="text-sm text-white/30">
                          {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString('en-IN') : 'Never'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.isActive !== false ? (
                          <div className="flex items-center gap-1 text-xs text-green-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-xs text-red-400">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Inactive</span>
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>

            {users.length === 0 && (
              <div className="text-center py-16 text-white/30">No users found</div>
            )}
          </motion.div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-white/40">
                Showing {((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white disabled:opacity-30 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm text-white/40">{page} / {totalPages}</span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white disabled:opacity-30 transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
