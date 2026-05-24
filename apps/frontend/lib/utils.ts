import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCredits(credits: number): string {
  if (credits >= 1000) return `${(credits / 1000).toFixed(1)}k`;
  return credits.toString();
}

export function formatBytes(bytes: bigint | number): string {
  const n = typeof bytes === 'bigint' ? Number(bytes) : bytes;
  if (n === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(n) / Math.log(k));
  return `${parseFloat((n / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const VIDEO_TYPES = [
  { id: 'AVATAR_VIDEO', label: 'Avatar Video', icon: '👤', description: 'AI avatar speaks your script' },
  { id: 'REEL', label: 'Short Reel', icon: '📱', description: 'Instagram/YouTube Shorts' },
  { id: 'PRODUCT_AD', label: 'Product Ad', icon: '🛍️', description: 'Showcase your product' },
  { id: 'FOUNDER_VIDEO', label: 'Founder Video', icon: '🎯', description: 'Personal brand video' },
  { id: 'TRAINING_VIDEO', label: 'Training Video', icon: '📚', description: 'Educational content' },
  { id: 'EXPLAINER_VIDEO', label: 'Explainer', icon: '💡', description: 'Explain your service' },
  { id: 'VOICEOVER', label: 'Voiceover', icon: '🎙️', description: 'AI voice generation' },
  { id: 'DUBBING', label: 'Video Dubbing', icon: '🌐', description: 'Translate your video' },
] as const;

export const INDIAN_LANGUAGES = [
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
  { code: 'en', name: 'English', nativeName: 'English' },
] as const;

export const SOCIAL_PLATFORMS = [
  { id: 'INSTAGRAM', name: 'Instagram', color: '#E1306C', icon: '📷' },
  { id: 'FACEBOOK', name: 'Facebook', color: '#1877F2', icon: '👥' },
  { id: 'LINKEDIN', name: 'LinkedIn', color: '#0A66C2', icon: '💼' },
  { id: 'YOUTUBE', name: 'YouTube', color: '#FF0000', icon: '▶️' },
  { id: 'TWITTER', name: 'X/Twitter', color: '#000000', icon: '🐦' },
  { id: 'TIKTOK', name: 'TikTok', color: '#010101', icon: '🎵' },
  { id: 'WHATSAPP', name: 'WhatsApp', color: '#25D366', icon: '💬' },
  { id: 'PINTEREST', name: 'Pinterest', color: '#BD081C', icon: '📌' },
] as const;

export function getJobStatusColor(status: string): string {
  const colors: Record<string, string> = {
    DRAFT: 'text-muted-foreground',
    QUEUED: 'text-blue-400',
    PROCESSING: 'text-yellow-400',
    WAITING_FOR_WEBHOOK: 'text-orange-400',
    COMPLETED: 'text-green-400',
    FAILED: 'text-red-400',
    CANCELLED: 'text-muted-foreground',
    REFUNDED: 'text-purple-400',
  };
  return colors[status] ?? 'text-muted-foreground';
}

export function getPlanBadgeColor(plan: string): string {
  const colors: Record<string, string> = {
    FREE_TRIAL: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    STARTER: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    CREATOR: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    BUSINESS: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    AGENCY: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    ENTERPRISE: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  };
  return colors[plan] ?? colors.FREE_TRIAL;
}
