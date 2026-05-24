'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Palette, Plus, Trash2, Star, Loader2, AlertCircle,
  Check, Edit3, Save, X, Upload, Type, Droplets,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const DEFAULT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

interface BrandColor {
  name: string;
  hex: string;
}

interface BrandFont {
  name: string;
  url?: string;
  role: 'heading' | 'body' | 'accent';
}

interface BrandKit {
  id: string;
  name: string;
  logoUrl?: string;
  colors?: BrandColor[];
  fonts?: BrandFont[];
  isDefault: boolean;
  createdAt: string;
}

export default function BrandKitPage() {
  const [kits, setKits] = useState<BrandKit[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [error, setError] = useState('');

  // New kit form state
  const [newName, setNewName] = useState('');
  const [newColors, setNewColors] = useState<BrandColor[]>([
    { name: 'Primary', hex: '#6366f1' },
    { name: 'Secondary', hex: '#8b5cf6' },
    { name: 'Accent', hex: '#ec4899' },
  ]);
  const [newFonts, setNewFonts] = useState<BrandFont[]>([
    { name: 'Inter', role: 'heading' },
    { name: 'Inter', role: 'body' },
  ]);

  useEffect(() => {
    loadKits();
  }, []);

  const loadKits = async () => {
    try {
      const res: any = await api.brandKit.list();
      setKits(res.data?.kits ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) { toast.error('Enter a kit name'); return; }
    setCreating(true);
    try {
      const res: any = await api.brandKit.create({
        name: newName,
        colors: newColors,
        fonts: newFonts,
      });
      setKits(prev => [...prev, res.data]);
      setShowNewForm(false);
      setNewName('');
      toast.success('Brand kit created!');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await api.brandKit.setDefault(id);
      setKits(prev => prev.map(k => ({ ...k, isDefault: k.id === id })));
      toast.success('Default kit updated!');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this brand kit?')) return;
    try {
      await api.brandKit.delete(id);
      setKits(prev => prev.filter(k => k.id !== id));
      toast.success('Brand kit deleted');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const addColor = () => {
    setNewColors(prev => [...prev, { name: `Color ${prev.length + 1}`, hex: '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0') }]);
  };

  return (
    <div className="min-h-screen p-6 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Brand Kit</h1>
          <p className="text-white/50 text-sm mt-1">Manage your brand colors, fonts, and assets</p>
        </div>
        <button
          onClick={() => setShowNewForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Brand Kit
        </button>
      </motion.div>

      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* New Kit Form */}
      {showNewForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 mb-6 border-primary-500/30"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white">New Brand Kit</h3>
            <button onClick={() => setShowNewForm(false)} className="text-white/40 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Kit Name</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Main Brand, Dark Theme, Festive..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-primary-500"
              />
            </div>

            {/* Colors */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-primary-400" />
                  <label className="text-sm font-medium text-white/70">Brand Colors</label>
                </div>
                <button onClick={addColor} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Color
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {newColors.map((color, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
                    <input
                      type="color"
                      value={color.hex}
                      onChange={(e) => setNewColors(prev => prev.map((c, idx) => idx === i ? { ...c, hex: e.target.value } : c))}
                      className="w-8 h-8 rounded-lg border-0 cursor-pointer bg-transparent"
                    />
                    <div className="flex-1 min-w-0">
                      <input
                        value={color.name}
                        onChange={(e) => setNewColors(prev => prev.map((c, idx) => idx === i ? { ...c, name: e.target.value } : c))}
                        className="w-full bg-transparent text-sm text-white placeholder-white/30 focus:outline-none"
                        placeholder="Color name"
                      />
                      <div className="text-xs text-white/30">{color.hex}</div>
                    </div>
                    <button
                      onClick={() => setNewColors(prev => prev.filter((_, idx) => idx !== i))}
                      className="text-white/20 hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Fonts */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Type className="w-4 h-4 text-primary-400" />
                <label className="text-sm font-medium text-white/70">Typography</label>
              </div>
              <div className="space-y-2">
                {newFonts.map((font, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                    <div className="w-20 text-xs text-white/40 capitalize">{font.role}</div>
                    <input
                      value={font.name}
                      onChange={(e) => setNewFonts(prev => prev.map((f, idx) => idx === i ? { ...f, name: e.target.value } : f))}
                      placeholder="Font name"
                      className="flex-1 bg-transparent text-sm text-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="flex-1 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {creating ? 'Creating...' : 'Create Kit'}
              </button>
              <button
                onClick={() => setShowNewForm(false)}
                className="px-6 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Kits Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary-400" />
        </div>
      ) : kits.length === 0 && !showNewForm ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Palette className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-white/40">No brand kits yet</p>
          <p className="text-white/20 text-sm mt-1">Create your first brand kit to get started</p>
          <button
            onClick={() => setShowNewForm(true)}
            className="mt-4 px-6 py-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-500 transition-colors"
          >
            Create Brand Kit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {kits.map((kit, idx) => (
            <motion.div
              key={kit.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`glass-card p-6 ${kit.isDefault ? 'border-primary-500/40' : ''}`}
            >
              {/* Kit header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {kit.logoUrl ? (
                    <img src={kit.logoUrl} alt={kit.name} className="w-10 h-10 rounded-lg object-contain" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                      <Palette className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-white">{kit.name}</h3>
                    {kit.isDefault && (
                      <span className="text-xs text-primary-400 flex items-center gap-1">
                        <Star className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!kit.isDefault && (
                    <button
                      onClick={() => handleSetDefault(kit.id)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-yellow-400 transition-all"
                      title="Set as default"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(kit.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Colors */}
              {kit.colors && kit.colors.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-white/40 mb-2">Colors</p>
                  <div className="flex flex-wrap gap-2">
                    {(kit.colors as BrandColor[]).map((color, i) => (
                      <div key={i} className="flex items-center gap-1.5 bg-white/5 rounded-lg px-2 py-1">
                        <div
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="text-xs text-white/60">{color.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Color swatches */}
              {kit.colors && kit.colors.length > 0 && (
                <div className="h-8 rounded-xl overflow-hidden flex mb-4">
                  {(kit.colors as BrandColor[]).map((color, i) => (
                    <div
                      key={i}
                      className="flex-1"
                      style={{ backgroundColor: color.hex }}
                      title={`${color.name}: ${color.hex}`}
                    />
                  ))}
                </div>
              )}

              {/* Fonts */}
              {kit.fonts && (kit.fonts as BrandFont[]).length > 0 && (
                <div>
                  <p className="text-xs text-white/40 mb-2">Fonts</p>
                  <div className="flex flex-wrap gap-2">
                    {(kit.fonts as BrandFont[]).map((font, i) => (
                      <span key={i} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded-lg text-white/60">
                        {font.name} <span className="text-white/30">({font.role})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
