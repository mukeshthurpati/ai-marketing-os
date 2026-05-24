// ================================================
// SHARED FRONTEND TYPES
// ================================================

export type SystemRole = 'SUPER_ADMIN' | 'TENANT_OWNER' | 'TENANT_ADMIN' | 'EDITOR' | 'VIEWER';
export type PlanTier = 'FREE_TRIAL' | 'STARTER' | 'CREATOR' | 'BUSINESS' | 'AGENCY' | 'ENTERPRISE';
export type VideoJobStatus = 'DRAFT' | 'QUEUED' | 'PROCESSING' | 'WAITING_FOR_WEBHOOK' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
export type PostStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED' | 'CANCELLED';
export type SocialPlatform = 'INSTAGRAM' | 'FACEBOOK' | 'LINKEDIN' | 'YOUTUBE' | 'TWITTER' | 'PINTEREST' | 'TIKTOK' | 'GOOGLE_BUSINESS' | 'WHATSAPP' | 'EMAIL';
export type LeadStatus = 'NEW' | 'QUALIFIED' | 'IN_PROGRESS' | 'CONVERTED' | 'LOST';

export interface User {
  id: string;
  email: string;
  systemRole: SystemRole;
  status: string;
  lastLoginAt?: string;
  profile?: {
    firstName: string;
    lastName?: string;
    displayName?: string;
    photoUrl?: string;
    languagePreference: string;
    timezone: string;
  };
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  status: string;
  plan: PlanTier;
  profile?: {
    companyName: string;
    logoUrl?: string;
    website?: string;
    industry?: string;
    defaultLanguage: string;
  };
}

export interface TenantWithRole extends Tenant {
  role: SystemRole;
}

export interface CreditBalance {
  id: string;
  tenantId: string;
  total: number;
  reserved: number;
  available: number;
  lifetimeUsed: number;
}

export interface CreditTransaction {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  description: string;
  jobId?: string;
  createdAt: string;
  user?: { email: string; profile?: { firstName: string } };
}

export interface Plan {
  id: string;
  tier: PlanTier;
  name: string;
  description?: string;
  monthlyCredits: number;
  maxTeamMembers: number;
  priceMonthlyINR?: number;
  priceYearlyINR?: number;
  hasWatermark: boolean;
  hasBulkGeneration: boolean;
  hasCustomAvatars: boolean;
  hasAPIAccess: boolean;
  hasPriorityQueue: boolean;
  hasCRM: boolean;
  features?: Record<string, any>;
}

export interface VideoProject {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  description?: string;
  status: string;
  type: string;
  aspectRatio: string;
  language: string;
  script?: string;
  hook?: string;
  avatarId?: string;
  voiceId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  jobs?: VideoJob[];
  _count?: { jobs: number; exports: number };
}

export interface VideoJob {
  id: string;
  type: string;
  status: VideoJobStatus;
  outputUrl?: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  creditsReserved: number;
  creditsUsed: number;
  progress?: number;
  errorMessage?: string;
  queueJobId?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Avatar {
  id: string;
  name: string;
  provider: string;
  thumbnailUrl?: string;
  gender?: string;
  style?: string;
  languages: string[];
  isCustom: boolean;
  isPremium: boolean;
}

export interface Voice {
  id: string;
  name: string;
  provider: string;
  language: string;
  accent?: string;
  gender?: string;
  style?: string;
  previewUrl?: string;
  isCustom: boolean;
  isCloned: boolean;
}

export interface BrandVoice {
  id: string;
  name: string;
  tone?: string;
  voiceType?: string;
  languagePreference: string;
  isDefault: boolean;
  formalityLevel: number;
  emojiUsage: boolean;
}

export interface BrandKit {
  id: string;
  name: string;
  logoUrl?: string;
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
  isDefault: boolean;
}

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  content: string;
  mediaUrls: string[];
  hashtags: string[];
  status: PostStatus;
  scheduledFor?: string;
  publishedAt?: string;
  platformPostUrl?: string;
  createdAt: string;
}

export interface Integration {
  id: string;
  provider: string;
  status: string;
  lastSyncAt?: string;
  errorMessage?: string;
  connectedAccounts: ConnectedAccount[];
}

export interface ConnectedAccount {
  id: string;
  provider: string;
  accountId: string;
  accountName?: string;
  accountType?: string;
  tokenExpiresAt?: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface CreditCostEstimate {
  operation: string;
  credits: number;
  description: string;
}

export interface JobStatusEvent {
  jobId: string;
  tenantId: string;
  status: string;
  progress?: number;
  outputUrl?: string;
  errorMessage?: string;
}
