'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Search, Loader2, AlertCircle, Plus, X,
  Building2, CreditCard, TrendingUp, CheckCircle,
  Gift,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminCreditsPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showGrant, setShowGrant] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<any | null>(null);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [granting, setGranting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTenants();
  }, [search]);

  const loadTenants = async () => {
    setLoading(true);
    try {
      const res: any = await api.admin.tenants({ limit: 50, search: search || undefined });
      setTenants(res.data?.tenants ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGrantCredits = async () => {
    if (!selectedTenant) { toast.error('Select a tenant'); return; }
    if (!amount || isNaN(+amount) || +amount <= 0) { toast.error('Enter a valid amount'); return; }
    if (!reason.trim()) { toast.error('Enter a reason'); return; }
    setGranting(true);
    try {
      await api.admin.addCredits({
        tenantId: selectedTenant.id,
        amount: +amount,
        reason,
      });
      toast.success(`${amount} credits added to ${selectedTenant.name}`);
      setShowGrant(false);
      setSelectedTenant(null);
      setAmount('');
      setReason('');
      loadTenants();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setGranting(false);
    }
  };

  const totalCredits = tenants.reduce((sum, t) => sum + (t.creditBalance?.available ?? 0), 0);
  const totalUsed = tenants.reduce((sum, t) => sum + ((t.creditBalance?.total ?? 0) - (t.creditBalance?.available ?? 0)), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Credit Management</h1>
          <p className="text-white/40 text-sm mt-0.5">Add or refund credits to tenants</p>
        </div>
        <button
          onClick={() => setShowGrant(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30 transition-all"
        >
          <Gift className="w-4 h-4" />
          Grant Credits
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Available Credits', value: totalCredits.toLocaleString(), icon: Zap, color: 'text-yellow-400' },
          { label: 'Total Credits Used', value: totalUsed.toLocaleString(), icon: TrendingUp, color: 'text-red-400' },
          { label: 'Active Tenants', value: tenants.filter(t => t.status === 'ACTIVE').length.toString(), icon: Building2, color: 'text-green-400' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5"
          >
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-sm text-white/50">{stat.label}</span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="glass-card p-4 mb-6 flex items-center gap-3">
        <Search className="w-4 h-4 text-white/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tenants..."
          className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none"
        />
      </motion.div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Tenant Credits Table */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-yellow-400" />
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Organization</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Plan</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Available</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden md:table-cell">Total Granted</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden lg:table-cell">Reserved</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant, i) => (
                <motion.tr
                  key={tenant.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
                        {tenant.name?.[0]?.toUpperCase() ?? 'T'}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{tenant.name}</div>
                        <div className="text-xs text-white/30">/{tenant.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-white/50 bg-white/10 px-2 py-1 rounded-lg">
                      {tenant.plan?.replace('_', ' ') ?? 'FREE'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-yellow-400" />
                      <span className="text-sm font-medium text-white">
                        {(tenant.creditBalance?.available ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="w-24 h-1 bg-white/10 rounded-full mt-1.5">
                      <div
                        className="h-full bg-yellow-400/60 rounded-full"
                        style={{
                          width: `${Math.min(100, ((tenant.creditBalance?.available ?? 0) / Math.max(1, tenant.creditBalance?.total ?? 1)) * 100)}%`
                        }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-sm text-white/50">
                      {(tenant.creditBalance?.total ?? 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="text-sm text-white/40">
                      {(tenant.creditBalance?.reserved ?? 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setSelectedTenant(tenant); setShowGrant(true); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs hover:bg-yellow-500/30 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Credits
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {tenants.length === 0 && (
            <div className="text-center py-16 text-white/30">No tenants found</div>
          )}
        </motion.div>
      )}

      {/* Grant Credits Modal */}
      <AnimatePresence>
        {showGrant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowGrant(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h2 className="text-lg font-bold text-white">Grant Credits</h2>
                </div>
                <button onClick={() => setShowGrant(false)} className="text-white/40 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Tenant selector */}
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Tenant</label>
                  {selectedTenant ? (
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-white/50" />
                        <span className="text-sm text-white">{selectedTenant.name}</span>
                      </div>
                      <button onClick={() => setSelectedTenant(null)} className="text-white/30 hover:text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <select
                      onChange={(e) => {
                        const t = tenants.find(t => t.id === e.target.value);
                        setSelectedTenant(t ?? null);
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-yellow-500/50"
                    >
                      <option value="" className="bg-dark-800">Select tenant...</option>
                      {tenants.map(t => (
                        <option key={t.id} value={t.id} className="bg-dark-800">{t.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Amount of Credits</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 100"
                    min="1"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-yellow-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Reason</label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-yellow-500/50"
                  >
                    <option value="" className="bg-dark-800">Select reason...</option>
                    <option value="Bonus credits" className="bg-dark-800">Bonus credits</option>
                    <option value="Support compensation" className="bg-dark-800">Support compensation</option>
                    <option value="Promotional grant" className="bg-dark-800">Promotional grant</option>
                    <option value="Refund" className="bg-dark-800">Refund</option>
                    <option value="Beta testing reward" className="bg-dark-800">Beta testing reward</option>
                    <option value="Admin correction" className="bg-dark-800">Admin correction</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleGrantCredits}
                  disabled={granting || !selectedTenant || !amount || !reason}
                  className="flex-1 py-3 rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30 font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {granting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <><Gift className="w-4 h-4" />Grant {amount || '—'} Credits</>
                  )}
                </button>
                <button
                  onClick={() => setShowGrant(false)}
                  className="px-6 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
