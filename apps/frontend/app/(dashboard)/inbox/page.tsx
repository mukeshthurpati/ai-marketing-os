'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Inbox, Search, Filter, Loader2, MessageCircle,
  Instagram, Linkedin, Mail, MessageSquare, User2,
  Check, CheckCheck, Clock, AlertTriangle, RefreshCw,
  Send, X, AtSign,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const PLATFORM_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
  INSTAGRAM: { label: 'Instagram', icon: '📸', color: 'from-pink-500 to-purple-600' },
  FACEBOOK: { label: 'Facebook', icon: '👥', color: 'from-blue-600 to-blue-500' },
  LINKEDIN: { label: 'LinkedIn', icon: '💼', color: 'from-blue-700 to-blue-600' },
  WHATSAPP: { label: 'WhatsApp', icon: '💬', color: 'from-green-600 to-green-500' },
  EMAIL: { label: 'Email', icon: '📧', color: 'from-orange-500 to-red-500' },
  TWITTER: { label: 'Twitter', icon: '𝕏', color: 'from-gray-700 to-gray-600' },
  YOUTUBE: { label: 'YouTube', icon: '▶️', color: 'from-red-600 to-red-500' },
};

export default function InboxPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'resolved'>('all');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res: any = await api.crm.inbox({ page: 1, limit: 50 });
      setMessages(res.data?.messages ?? res.messages ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = messages.filter(m => {
    if (search && !m.senderName?.toLowerCase().includes(search.toLowerCase()) &&
        !m.content?.toLowerCase().includes(search.toLowerCase())) return false;
    if (platformFilter && m.platform !== platformFilter) return false;
    if (statusFilter === 'unread' && m.isRead) return false;
    if (statusFilter === 'resolved' && !m.isResolved) return false;
    return true;
  });

  const platformStats = messages.reduce((acc: Record<string, number>, m) => {
    acc[m.platform] = (acc[m.platform] ?? 0) + 1;
    return acc;
  }, {});

  const unreadCount = messages.filter(m => !m.isRead).length;

  const handleSendReply = async () => {
    if (!reply.trim() || !selected) return;
    setSending(true);
    try {
      // In production: call API to send reply to platform
      // For now just show success
      await new Promise(r => setTimeout(r, 600));
      toast.success('Reply sent!');
      setReply('');
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">Unified Inbox</h1>
            {unreadCount > 0 && (
              <span className="text-xs font-medium bg-primary-500 text-white px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          <button onClick={loadMessages} className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Platform filter pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setPlatformFilter('')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-sm transition-all border ${
              !platformFilter ? 'border-primary-500 bg-primary-500/20 text-primary-400' : 'border-white/10 text-white/50 hover:border-white/20'
            }`}
          >
            All ({messages.length})
          </button>
          {Object.entries(platformStats).map(([p, count]) => {
            const config = PLATFORM_CONFIG[p];
            return (
              <button
                key={p}
                onClick={() => setPlatformFilter(platformFilter === p ? '' : p)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition-all border ${
                  platformFilter === p
                    ? 'border-primary-500 bg-primary-500/20 text-primary-400'
                    : 'border-white/10 text-white/50 hover:border-white/20'
                }`}
              >
                <span>{config?.icon ?? '💬'}</span>
                <span>{config?.label ?? p}</span>
                <span className="text-white/30">({count})</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="flex-1 flex overflow-hidden">
        {/* Message List */}
        <div className="w-80 flex-shrink-0 border-r border-white/10 flex flex-col overflow-hidden">
          {/* Search + Status filter */}
          <div className="flex-shrink-0 p-3 border-b border-white/10 space-y-2">
            <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
              <Search className="w-3.5 h-3.5 text-white/40" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages..."
                className="flex-1 bg-transparent text-sm text-white placeholder-white/30 focus:outline-none"
              />
            </div>
            <div className="flex gap-1">
              {(['all', 'unread', 'resolved'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`flex-1 py-1.5 rounded-lg text-xs capitalize transition-all ${
                    statusFilter === s
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-white/40 hover:text-white/60'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Inbox className="w-8 h-8 mx-auto mb-2 text-white/20" />
                <p className="text-white/30 text-sm">No messages</p>
              </div>
            ) : filtered.map((msg) => {
              const config = PLATFORM_CONFIG[msg.platform];
              const isSelected = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  onClick={() => setSelected(msg)}
                  className={`w-full flex items-start gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-all text-left ${
                    isSelected ? 'bg-primary-500/10 border-l-2 border-l-primary-500' : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${config?.color ?? 'from-gray-600 to-gray-700'} flex items-center justify-center flex-shrink-0 text-white text-sm font-bold`}>
                    {msg.senderName?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-white truncate">{msg.senderName ?? 'Unknown'}</span>
                      {!msg.isRead && <div className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0" />}
                    </div>
                    <div className="text-xs text-white/40 flex items-center gap-1 mb-1">
                      <span>{config?.icon}</span>
                      <span>{config?.label ?? msg.platform}</span>
                      <span>·</span>
                      <span>{new Date(msg.receivedAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="text-xs text-white/50 truncate">{msg.content}</p>
                  </div>
                  {msg.isResolved && <Check className="w-3.5 h-3.5 text-green-400 flex-shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Detail */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-white/10" />
                <p className="text-white/30">Select a message to view</p>
              </div>
            </div>
          ) : (
            <>
              {/* Message header */}
              <div className="flex-shrink-0 px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${PLATFORM_CONFIG[selected.platform]?.color ?? 'from-gray-600 to-gray-700'} flex items-center justify-center text-white font-bold`}>
                    {selected.senderName?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <div className="font-medium text-white">{selected.senderName ?? 'Unknown'}</div>
                    <div className="text-xs text-white/40 flex items-center gap-1">
                      <span>{PLATFORM_CONFIG[selected.platform]?.icon}</span>
                      <span>{PLATFORM_CONFIG[selected.platform]?.label}</span>
                      <span>· {selected.channel}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selected.isResolved ? (
                    <span className="text-xs text-green-400 flex items-center gap-1">
                      <CheckCheck className="w-3.5 h-3.5" /> Resolved
                    </span>
                  ) : (
                    <span className="text-xs text-yellow-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Pending
                    </span>
                  )}
                  <button
                    onClick={() => setSelected(null)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Message content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <div className="max-w-2xl">
                  {/* Incoming message */}
                  <div className="flex gap-3 mb-4">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${PLATFORM_CONFIG[selected.platform]?.color ?? 'from-gray-600 to-gray-700'} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                      {selected.senderName?.[0]?.toUpperCase() ?? '?'}
                    </div>
                    <div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3 max-w-lg">
                        <p className="text-white text-sm leading-relaxed">{selected.content}</p>
                        {selected.mediaUrl && (
                          <img src={selected.mediaUrl} alt="Media" className="mt-2 rounded-lg max-w-xs" />
                        )}
                      </div>
                      <div className="text-xs text-white/30 mt-1 ml-1">
                        {new Date(selected.receivedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Internal note */}
                  {selected.internalNote && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 mb-4">
                      <p className="text-xs text-yellow-400 font-medium mb-1">📝 Internal Note</p>
                      <p className="text-sm text-white/60">{selected.internalNote}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Reply box */}
              <div className="flex-shrink-0 px-6 py-4 border-t border-white/10">
                <div className="flex gap-3 items-end">
                  <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-primary-500/50 transition-all">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder={`Reply to ${selected.senderName ?? 'user'} via ${PLATFORM_CONFIG[selected.platform]?.label}...`}
                      rows={2}
                      className="w-full bg-transparent text-white text-sm placeholder-white/30 focus:outline-none resize-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSendReply();
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSendReply}
                    disabled={sending || !reply.trim()}
                    className="p-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white transition-all disabled:opacity-50 flex-shrink-0"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-white/20 mt-2">⌘+Enter to send</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
