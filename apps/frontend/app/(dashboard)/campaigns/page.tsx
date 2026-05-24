'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone, Plus, Search, Filter, Loader2, AlertCircle,
  MoreHorizontal, Calendar, Users, BarChart2, Play, Pause,
  CheckCircle, Archive, Pencil, Trash2, X, Target,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, { label: string; class: string }> = {
  DRAFT: { label: 'Draft', class: 'text-white/50 bg-white/10' },
  ACTIVE: { label: 'Active', class: 'text-green-400 bg-green-500/20' },
  PAUSED: { label: 'Paused', class: 'text-yellow-400 bg-yellow-500/20' },
  COMPLETED: { label: 'Completed', class: 'text-blue-400 bg-blue-500/20' },
  ARCHIVED: { label: 'Archived', class: 'text-white/30 bg-white/5' },
};

const PLATFORM_ICONS: Record<string, string> = {
  INSTAGRAM: '📸',
  FACEBOOK: '👥',
  YOUTUBE: '▶️',
  LINKEDIN: '💼',
  TWITTER: '𝕏',
  WHATSAPP: '💬',
};

export default function CampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showNewModal, setShowNewModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [error, setError] = useState('');

  // New campaign form
  const [form, setForm] = useState({
    name: '',
    description: '',
    goal: '',
    platforms: [] as string[],
    startDate: '',
    endDate: '',
    budget: '',
  });

  useEffect(() => {
    loadCampaigns();
  }, [page, search, statusFilter]);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const res: any = await api.campaigns.list({ page, limit: 12, search, status: statusFilter || undefined });
      setCampaigns(res.data?.campaigns ?? []);
      setTotal(res.data?.total ?? 0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error('Campaign name required'); return; }
    setCreating(true);
    try {
      const res: any = await api.campaigns.create({
        ...form,
        budget: form.budget ? parseFloat(form.budget) : undefined,
      });
      setCampaigns(prev => [res.data, ...prev]);
      setShowNewModal(false);
      setForm({ name: '', description: '', goal: '', platforms: [], startDate: '', endDate: '', budget: '' });
      toast.success('Campaign created!');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.campaigns.updateStatus(id, status);
      setCampaigns(prev => prev.map(c => c.id === id ? { ...c, status } : c));
      setOpenMenu(null);
      toast.success(`Campaign ${status.toLowerCase()}`);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this campaign?')) return;
    try {
      await api.campaigns.delete(id);
      setCampaigns(prev => prev.filter(c => c.id !== id));
      setOpenMenu(null);
      toast.success('Campaign deleted');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const togglePlatform = (p: string) => {
    setForm(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p)
        ? prev.platforms.filter(x => x !== p)
        : [...prev.platforms, p],
    }));
  };

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Campaigns</h1>
          <p className="text-white/50 text-sm mt-1">Plan and manage your marketing campaigns</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex-1 min-w-64 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
          <Search className="w-4 h-4 text-white/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="flex-1 bg-transparent text-white text-sm placeholder-white/30 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['', 'ACTIVE', 'DRAFT', 'PAUSED', 'COMPLETED'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-xl text-sm transition-all ${
                statusFilter === s
                  ? 'bg-primary-600 text-white'
                  : 'bg-white/5 border border-white/10 text-white/50 hover:text-white hover:border-white/20'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </motion.div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Campaigns Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Megaphone className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40">No campaigns found</p>
          <p className="text-white/20 text-sm mt-1">Create your first campaign to get started</p>
          <button
            onClick={() => setShowNewModal(true)}
            className="mt-4 px-6 py-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-500 transition-colors"
          >
            Create Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {campaigns.map((campaign, idx) => {
            const statusMeta = STATUS_COLORS[campaign.status] ?? STATUS_COLORS.DRAFT;
            return (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card p-5 hover:border-white/20 transition-all relative"
              >
                {/* Status + Menu */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs px-2 py-1 rounded-lg font-medium ${statusMeta.class}`}>
                    {statusMeta.label}
                  </span>
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenu(openMenu === campaign.id ? null : campaign.id)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {openMenu === campaign.id && (
                      <div className="absolute right-0 top-8 w-44 bg-dark-800 border border-white/10 rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                        {campaign.status === 'DRAFT' && (
                          <button onClick={() => handleStatusChange(campaign.id, 'ACTIVE')}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <Play className="w-3.5 h-3.5" /> Activate
                          </button>
                        )}
                        {campaign.status === 'ACTIVE' && (
                          <button onClick={() => handleStatusChange(campaign.id, 'PAUSED')}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <Pause className="w-3.5 h-3.5" /> Pause
                          </button>
                        )}
                        {campaign.status === 'PAUSED' && (
                          <button onClick={() => handleStatusChange(campaign.id, 'ACTIVE')}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                            <Play className="w-3.5 h-3.5" /> Resume
                          </button>
                        )}
                        <button onClick={() => handleStatusChange(campaign.id, 'COMPLETED')}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                          <CheckCircle className="w-3.5 h-3.5" /> Mark Complete
                        </button>
                        <button onClick={() => handleStatusChange(campaign.id, 'ARCHIVED')}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                          <Archive className="w-3.5 h-3.5" /> Archive
                        </button>
                        <div className="border-t border-white/10 mt-1 pt-1">
                          <button onClick={() => handleDelete(campaign.id)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-all">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="font-semibold text-white mb-1.5 truncate">{campaign.name}</h3>
                {campaign.description && (
                  <p className="text-sm text-white/40 mb-3 line-clamp-2">{campaign.description}</p>
                )}

                {/* Goal */}
                {campaign.goal && (
                  <div className="flex items-center gap-1.5 text-xs text-white/50 mb-3">
                    <Target className="w-3.5 h-3.5" />
                    <span>{campaign.goal}</span>
                  </div>
                )}

                {/* Platforms */}
                {campaign.platforms?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {campaign.platforms.map((p: string) => (
                      <span key={p} className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">
                        {PLATFORM_ICONS[p] ?? ''} {p}
                      </span>
                    ))}
                  </div>
                )}

                {/* Dates */}
                {(campaign.startDate || campaign.endDate) && (
                  <div className="flex items-center gap-1.5 text-xs text-white/40 mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {campaign.startDate ? new Date(campaign.startDate).toLocaleDateString('en-IN') : '—'}
                      {' → '}
                      {campaign.endDate ? new Date(campaign.endDate).toLocaleDateString('en-IN') : 'Ongoing'}
                    </span>
                  </div>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 pt-3 border-t border-white/10">
                  <div className="flex items-center gap-1 text-xs text-white/40">
                    <BarChart2 className="w-3.5 h-3.5" />
                    <span>{campaign._count?.posts ?? 0} posts</span>
                  </div>
                  {campaign.budget && (
                    <div className="text-xs text-white/40">
                      ₹{Number(campaign.budget).toLocaleString('en-IN')} budget
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* New Campaign Modal */}
      <AnimatePresence>
        {showNewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowNewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">New Campaign</h2>
                <button onClick={() => setShowNewModal(false)} className="text-white/40 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">Campaign Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Diwali 2025 Campaign"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="Campaign overview..."
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 resize-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">Campaign Goal</label>
                  <input
                    value={form.goal}
                    onChange={(e) => setForm(p => ({ ...p, goal: e.target.value }))}
                    placeholder="e.g. Increase brand awareness, Drive 500 sales"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Platforms</label>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(PLATFORM_ICONS).map(([p, icon]) => (
                      <button
                        key={p}
                        onClick={() => togglePlatform(p)}
                        className={`px-3 py-1.5 rounded-xl text-sm transition-all border ${
                          form.platforms.includes(p)
                            ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                            : 'border-white/10 bg-white/5 text-white/50 hover:border-white/20'
                        }`}
                      >
                        {icon} {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-1.5">Start Date</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-1.5">End Date</label>
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-primary-500 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1.5">Budget (₹)</label>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={(e) => setForm(p => ({ ...p, budget: e.target.value }))}
                    placeholder="0"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleCreate}
                  disabled={creating}
                  className="flex-1 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {creating ? 'Creating...' : 'Create Campaign'}
                </button>
                <button
                  onClick={() => setShowNewModal(false)}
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
