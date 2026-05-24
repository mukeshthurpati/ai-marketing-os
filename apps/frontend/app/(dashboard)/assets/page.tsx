'use client';
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Upload, FolderPlus, Search, Grid3X3, List,
  Image, Video, Music, FileText, Loader2,
  Trash2, Download, MoreHorizontal, FolderOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { cn, formatRelativeTime } from '../../../lib/utils';

const ASSET_TYPES = [
  { id: '', label: 'All' },
  { id: 'IMAGE', label: 'Images' },
  { id: 'VIDEO', label: 'Videos' },
  { id: 'AUDIO', label: 'Audio' },
  { id: 'DOCUMENT', label: 'Documents' },
];

const ASSET_ICONS: Record<string, React.ElementType> = {
  IMAGE: Image,
  VIDEO: Video,
  AUDIO: Music,
  DOCUMENT: FileText,
};

function AssetCard({ asset, onDelete }: { asset: any; onDelete: (id: string) => void }) {
  const Icon = ASSET_ICONS[asset.type] ?? FileText;
  const isImage = asset.type === 'IMAGE';
  const isVideo = asset.type === 'VIDEO';

  return (
    <motion.div
      className="group relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.02] transition-all hover:border-white/10"
      whileHover={{ y: -1 }}
    >
      {/* Preview */}
      <div className="relative aspect-square bg-white/5">
        {isImage && asset.url ? (
          <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
        ) : isVideo && asset.url ? (
          <video src={asset.url} className="h-full w-full object-cover" muted playsInline />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon className="h-10 w-10 text-muted-foreground/30" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          {asset.url && (
            <a href={asset.url} download className="rounded-lg bg-white/10 p-2 hover:bg-white/20">
              <Download className="h-4 w-4 text-white" />
            </a>
          )}
          <button onClick={() => onDelete(asset.id)} className="rounded-lg bg-red-500/20 p-2 hover:bg-red-500/30">
            <Trash2 className="h-4 w-4 text-red-400" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-2.5">
        <p className="truncate text-xs font-medium text-foreground">{asset.name}</p>
        <div className="mt-0.5 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground capitalize">{asset.type?.toLowerCase()}</span>
          <span className="text-[10px] text-muted-foreground">
            {asset.sizeBytes ? `${(asset.sizeBytes / 1024 / 1024).toFixed(1)} MB` : ''}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function AssetsPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const { data, isLoading } = useQuery({
    queryKey: ['assets', { search, typeFilter }],
    queryFn: () => api.assets.list({ search, type: typeFilter }) as any,
    staleTime: 30000,
  });

  const assets: any[] = (data as any)?.data?.assets ?? [];
  const usage = (data as any)?.data?.usage;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', file.name);
        await api.assets.upload(formData);
      }
      toast.success(`Uploaded ${files.length} file${files.length > 1 ? 's' : ''}!`);
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    } catch (error: any) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this asset?')) return;
    try {
      await api.assets.delete(id);
      toast.success('Asset deleted');
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Assets</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {usage ? `${(usage.usedGB ?? 0).toFixed(2)} GB / ${usage.maxGB ?? 10} GB used` : 'Manage your media files'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
            onChange={handleUpload}
            className="hidden"
          />
          <motion.button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload
          </motion.button>
        </div>
      </div>

      {/* Storage bar */}
      {usage && (
        <div className="mb-6 rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Storage</span>
            <span className="text-foreground font-medium">{(usage.usedGB ?? 0).toFixed(2)} GB / {usage.maxGB ?? 10} GB</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(((usage.usedGB ?? 0) / (usage.maxGB ?? 10)) * 100, 100)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div className="flex items-center gap-2">
          {ASSET_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTypeFilter(t.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                typeFilter === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-white/10 bg-white/[0.02] text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
            <button onClick={() => setView('grid')} className={cn('rounded p-1', view === 'grid' ? 'bg-white/10 text-foreground' : 'text-muted-foreground')}>
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setView('list')} className={cn('rounded p-1', view === 'list' ? 'bg-white/10 text-foreground' : 'text-muted-foreground')}>
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Drop zone hint when empty */}
      {!isLoading && assets.length === 0 && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/10 bg-white/[0.01] py-16 text-center cursor-pointer hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all"
        >
          <Upload className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <p className="text-foreground font-medium">Drop files here or click to upload</p>
          <p className="text-sm text-muted-foreground mt-1">Images, videos, audio, and documents</p>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl bg-white/5 aspect-square" />
          ))}
        </div>
      ) : assets.length > 0 && view === 'grid' ? (
        <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {assets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} onDelete={handleDelete} />
          ))}
        </div>
      ) : assets.length > 0 && view === 'list' ? (
        <GlassCard className="p-0 overflow-hidden">
          <div className="divide-y divide-white/5">
            {assets.map((asset) => {
              const Icon = ASSET_ICONS[asset.type] ?? FileText;
              return (
                <div key={asset.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/5">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{asset.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{asset.type?.toLowerCase()} · {formatRelativeTime(asset.createdAt)}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {asset.sizeBytes ? `${(asset.sizeBytes / 1024 / 1024).toFixed(1)} MB` : '—'}
                  </span>
                  <div className="flex items-center gap-1">
                    {asset.url && (
                      <a href={asset.url} download className="rounded p-1.5 text-muted-foreground hover:text-foreground">
                        <Download className="h-4 w-4" />
                      </a>
                    )}
                    <button onClick={() => handleDelete(asset.id)} className="rounded p-1.5 text-muted-foreground hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}
