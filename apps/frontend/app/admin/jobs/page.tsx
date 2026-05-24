'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Film, Loader2, RefreshCw, AlertCircle, Clock, CheckCircle, XCircle, Zap } from 'lucide-react';
import api from '@/lib/api';

const STATUS_CONFIG: Record<string, { label: string; class: string; icon: typeof Clock }> = {
  QUEUED: { label: 'Queued', class: 'text-blue-400 bg-blue-500/20', icon: Clock },
  PROCESSING: { label: 'Processing', class: 'text-yellow-400 bg-yellow-500/20', icon: Zap },
  COMPLETED: { label: 'Completed', class: 'text-green-400 bg-green-500/20', icon: CheckCircle },
  FAILED: { label: 'Failed', class: 'text-red-400 bg-red-500/20', icon: XCircle },
  CANCELLED: { label: 'Cancelled', class: 'text-white/30 bg-white/5', icon: XCircle },
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = () => {
    setLoading(true);
    api.admin.jobs({ limit: 50 }).then((res: any) => {
      setJobs(res.data?.jobs ?? []);
    }).catch((e: any) => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(() => { loadJobs(); }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Video Jobs</h1>
          <p className="text-white/40 text-sm mt-0.5">All video generation jobs across tenants</p>
        </div>
        <button onClick={loadJobs} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Job ID</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Type</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden md:table-cell">Provider</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden lg:table-cell">Credits</th>
                <th className="text-left text-xs font-medium text-white/40 px-4 py-3 hidden xl:table-cell">Created</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, i) => {
                const statusMeta = STATUS_CONFIG[job.status] ?? STATUS_CONFIG.QUEUED;
                const StatusIcon = statusMeta.icon;
                return (
                  <motion.tr
                    key={job.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Film className="w-3.5 h-3.5 text-white/30" />
                        <span className="text-xs text-white/40 font-mono">{job.id.slice(0, 12)}...</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-white/60">{job.type?.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium flex items-center gap-1 w-fit ${statusMeta.class}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusMeta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs text-white/40">{job.provider ?? 'MOCK'}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-white/40">{job.creditsUsed ?? 0} used</span>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <span className="text-xs text-white/30">{new Date(job.createdAt).toLocaleString('en-IN')}</span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {jobs.length === 0 && <div className="text-center py-16 text-white/30">No jobs found</div>}
        </motion.div>
      )}
    </div>
  );
}
