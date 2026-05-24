'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, Search, Loader2, AlertCircle, RefreshCw,
  ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock,
  Users, CreditCard, BarChart2, Calendar,
} from 'lucide-react';
import api from '@/lib/api';

const PLAN_COLORS: Record<string, string> = {
  FREE_TRIAL: 'text-white/50 bg-white/10',
  STARTER: 'text-blue-400 bg-blue-500/20',
  CREATOR: 'text-purple-400 bg-purple-500/20',
  BUSINESS: 'text-green-400 bg-green-500/20',
  AGENCY: 'text-yellow-400 bg-yellow-500/20',
  ENTERPRISE: 'text-red-400 bg-red-500/20',
};

export default function AdminTenantsPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const LIMIT = 20;

  useEffect(() => {
    loadTenants();
  }, [page, search]);

  const loadTenants = async () => {
    setLoading(true);
    try {
      const res: any = await api.admin.tenants({ page, limit: LIMIT, search: search || undefined });
      setTenants(res.data?.tenants ?? []);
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
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Tenants</h1>
          <p className="text-white/40 text-sm mt-0.5">{total.toLocaleString()} total organizations</p>
        </div>
        <button onClick={loadTenants} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass-card p-4 mb-6 flex items-center gap-3">
        <Search className="w-4 h-4 text-white/40" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name or slug..."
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
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Organization</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden md:table-cell">Plan</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden lg:table-cell">Members</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden lg:table-cell">Credits</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden xl:table-cell">Videos</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden xl:table-cell">Joined</th>
                  <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((tenant, i) => (
                  <motion.tr
                    key={tenant.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {tenant.logoUrl ? (
                          <img src={tenant.logoUrl} alt={tenant.name} className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
                            {tenant.name?.[0]?.toUpperCase() ?? 'T'}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-white">{tenant.name}</div>
                          <div className="text-xs text-white/30">/{tenant.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium ${PLAN_COLORS[tenant.plan] ?? 'text-white/50 bg-white/10'}`}>
                        {tenant.plan?.replace('_', ' ') ?? 'FREE'}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1 text-sm text-white/60">
                        <Users className="w-3.5 h-3.5" />
                        <span>{tenant._count?.members ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-1 text-sm text-white/60">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{tenant.creditBalance?.available?.toLocaleString() ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <div className="flex items-center gap-1 text-sm text-white/60">
                        <BarChart2 className="w-3.5 h-3.5" />
                        <span>{tenant._count?.videoProjects ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <div className="flex items-center gap-1 text-sm text-white/40">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(tenant.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {tenant.status === "ACTIVE" ? (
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
                ))}
              </tbody>
            </table>

            {tenants.length === 0 && (
              <div className="text-center py-16 text-white/30">No tenants found</div>
            )}
          </motion.div>

          {/* Pagination */}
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
