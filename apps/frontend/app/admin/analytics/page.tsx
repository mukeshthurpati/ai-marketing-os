'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, TrendingUp, Users, Film, Loader2, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.dashboard().then((res: any) => {
      setStats(res.data ?? res);
    }).catch((e: any) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 className="w-8 h-8 animate-spin text-red-400" />
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
        <p className="text-white/40 text-sm mt-0.5">System-wide usage and performance metrics</p>
      </motion.div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Tenants', value: stats.totalTenants ?? 0, icon: Users, color: 'text-blue-400' },
            { label: 'Active Tenants', value: stats.activeTenants ?? 0, icon: TrendingUp, color: 'text-green-400' },
            { label: 'Total Users', value: stats.totalUsers ?? 0, icon: Users, color: 'text-purple-400' },
            { label: 'Total Videos', value: stats.totalVideos ?? 0, icon: Film, color: 'text-red-400' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-5"
            >
              <s.icon className={`w-6 h-6 ${s.color} mb-3`} />
              <div className="text-2xl font-bold text-white">{s.value.toLocaleString()}</div>
              <div className="text-sm text-white/40 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
