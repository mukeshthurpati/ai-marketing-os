'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft, ChevronRight, Plus, Calendar,
  Instagram, Youtube, Linkedin, Twitter, Clock,
  CheckCircle, AlertCircle, Loader2,
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { cn } from '../../../lib/utils';
import type { SocialPost } from '../../../types';

const PLATFORM_COLORS: Record<string, string> = {
  INSTAGRAM: 'bg-gradient-to-r from-pink-500 to-purple-600',
  FACEBOOK: 'bg-blue-600',
  YOUTUBE: 'bg-red-600',
  LINKEDIN: 'bg-blue-700',
  TWITTER: 'bg-sky-500',
  TIKTOK: 'bg-gray-900 border border-white/20',
  PINTEREST: 'bg-red-500',
  GOOGLE_BUSINESS: 'bg-green-600',
  WHATSAPP: 'bg-green-500',
};

const PLATFORM_ICONS: Record<string, string> = {
  INSTAGRAM: '📸',
  FACEBOOK: '👥',
  YOUTUBE: '▶️',
  LINKEDIN: '💼',
  TWITTER: '🐦',
  TIKTOK: '🎵',
  PINTEREST: '📌',
  GOOGLE_BUSINESS: '🏢',
  WHATSAPP: '💬',
};

const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'text-muted-foreground',
  SCHEDULED: 'text-blue-400',
  PUBLISHED: 'text-green-400',
  FAILED: 'text-red-400',
  PUBLISHING: 'text-yellow-400',
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  return days;
}

export default function CalendarPage() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const queryClient = useQueryClient();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = getCalendarDays(year, month);

  const startDate = new Date(year, month, 1).toISOString();
  const endDate = new Date(year, month + 1, 0).toISOString();

  const { data, isLoading } = useQuery({
    queryKey: ['social-calendar', year, month],
    queryFn: () => api.social.calendar({ startDate, endDate }) as any,
    staleTime: 30000,
  });

  const posts: SocialPost[] = (data as any)?.data?.posts ?? [];

  const getPostsForDay = (day: number) => {
    const dayStr = new Date(year, month, day).toISOString().split('T')[0];
    return posts.filter((p) => p.scheduledFor?.startsWith(dayStr));
  };

  const selectedDayPosts = selectedDay ? getPostsForDay(selectedDay) : [];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="min-h-full p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content Calendar</h1>
          <p className="mt-1 text-sm text-muted-foreground">Schedule and manage your social media posts</p>
        </div>
        <Link href="/create">
          <motion.button
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="h-4 w-4" />
            Schedule Post
          </motion.button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <GlassCard>
            {/* Month navigation */}
            <div className="mb-5 flex items-center justify-between">
              <button onClick={prevMonth} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="text-sm font-semibold text-foreground">
                {MONTHS[month]} {year}
              </h2>
              <button onClick={nextMonth} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-all">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Day headers */}
            <div className="mb-2 grid grid-cols-7 text-center">
              {DAYS.map((d) => (
                <div key={d} className="py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{d}</div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} />;
                const dayPosts = getPostsForDay(day);
                const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                const isSelected = day === selectedDay;

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={cn(
                      'relative flex flex-col items-center rounded-lg p-2 text-xs transition-all min-h-[48px]',
                      isSelected ? 'bg-indigo-600 text-white' : isToday ? 'bg-indigo-500/10 text-indigo-400' : 'hover:bg-white/5 text-foreground',
                    )}
                  >
                    <span className={cn('font-semibold', isSelected && 'text-white')}>{day}</span>
                    {dayPosts.length > 0 && (
                      <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                        {dayPosts.slice(0, 3).map((p, pi) => (
                          <div
                            key={pi}
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              isSelected ? 'bg-white/60' : PLATFORM_COLORS[p.platform]?.replace(/bg-/, 'bg-'),
                              'bg-indigo-400',
                            )}
                          />
                        ))}
                        {dayPosts.length > 3 && (
                          <span className={cn('text-[8px] leading-none', isSelected ? 'text-white/60' : 'text-muted-foreground')}>
                            +{dayPosts.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Platform quick stats */}
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {Object.entries(PLATFORM_ICONS).slice(0, 5).map(([platform, icon]) => {
              const count = posts.filter(p => p.platform === platform).length;
              return (
                <div key={platform} className="flex flex-col items-center rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <span className="text-xl mb-1">{icon}</span>
                  <span className="text-xs font-semibold text-foreground">{count}</span>
                  <span className="text-[10px] text-muted-foreground capitalize">{platform.toLowerCase()}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day detail */}
        <div>
          <GlassCard className="sticky top-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                {selectedDay ? (
                  <>{MONTHS[month].slice(0, 3)} {selectedDay}</>
                ) : (
                  'Select a day'
                )}
              </h3>
              {selectedDay && (
                <span className="text-xs text-muted-foreground">{selectedDayPosts.length} posts</span>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : selectedDayPosts.length > 0 ? (
              <div className="space-y-3">
                {selectedDayPosts.map((post) => (
                  <div key={post.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                    <div className="flex items-start gap-2 mb-2">
                      <span className="text-base">{PLATFORM_ICONS[post.platform]}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-foreground capitalize">
                            {post.platform.toLowerCase()}
                          </span>
                          <span className={cn('text-[10px] font-medium', STATUS_STYLES[post.status])}>
                            {post.status}
                          </span>
                        </div>
                        {post.scheduledFor && (
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                            <Clock className="h-3 w-3" />
                            {new Date(post.scheduledFor).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{post.content}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <Calendar className="h-8 w-8 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">No posts scheduled</p>
                <p className="text-xs text-muted-foreground/60 mt-1">for this day</p>
                <Link href="/create" className="mt-3">
                  <button className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-400 hover:bg-indigo-500/20 transition-all">
                    <Plus className="h-3.5 w-3.5" />
                    Create & Schedule
                  </button>
                </Link>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
