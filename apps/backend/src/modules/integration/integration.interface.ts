import { IntegrationProvider } from '@prisma/client';

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string;
  accountId?: string;
  accountName?: string;
  accountType?: string;
}

export interface PostContent {
  content: string;
  mediaUrls?: string[];
  hashtags?: string[];
  scheduledFor?: Date;
  platform: string;
  accountId: string;
  metadata?: Record<string, any>;
}

export interface PostResult {
  platformPostId: string;
  platformPostUrl?: string;
  publishedAt: Date;
}

export interface AnalyticsData {
  impressions: number;
  reach: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  views: number;
  saves: number;
  date: Date;
}

export interface IIntegrationProvider {
  readonly provider: IntegrationProvider;

  // OAuth flow
  getOAuthUrl(tenantId: string, state: string): string;
  exchangeCode(code: string, redirectUri: string): Promise<OAuthTokens>;
  refreshToken(refreshToken: string): Promise<OAuthTokens>;

  // Account info
  getAccountInfo(accessToken: string): Promise<{ id: string; name: string; type: string }>;

  // Publishing
  publishPost(tokens: OAuthTokens, content: PostContent): Promise<PostResult>;
  deletePost(tokens: OAuthTokens, platformPostId: string): Promise<void>;

  // Analytics
  fetchAnalytics(tokens: OAuthTokens, postId: string, date: Date): Promise<AnalyticsData>;
  fetchAccountAnalytics(tokens: OAuthTokens, from: Date, to: Date): Promise<AnalyticsData[]>;

  // Comments
  fetchComments(tokens: OAuthTokens, postId: string): Promise<any[]>;

  // Health
  isTokenValid(accessToken: string): Promise<boolean>;
}

// Base class with common OAuth utilities
export abstract class BaseIntegrationProvider implements IIntegrationProvider {
  abstract readonly provider: IntegrationProvider;

  abstract getOAuthUrl(tenantId: string, state: string): string;
  abstract exchangeCode(code: string, redirectUri: string): Promise<OAuthTokens>;
  abstract refreshToken(refreshToken: string): Promise<OAuthTokens>;
  abstract getAccountInfo(accessToken: string): Promise<{ id: string; name: string; type: string }>;
  abstract publishPost(tokens: OAuthTokens, content: PostContent): Promise<PostResult>;
  abstract deletePost(tokens: OAuthTokens, platformPostId: string): Promise<void>;
  abstract fetchAnalytics(tokens: OAuthTokens, postId: string, date: Date): Promise<AnalyticsData>;
  abstract fetchAccountAnalytics(tokens: OAuthTokens, from: Date, to: Date): Promise<AnalyticsData[]>;
  abstract fetchComments(tokens: OAuthTokens, postId: string): Promise<any[]>;
  abstract isTokenValid(accessToken: string): Promise<boolean>;

  protected buildOAuthUrl(
    baseUrl: string,
    params: Record<string, string>,
  ): string {
    const query = new URLSearchParams(params).toString();
    return `${baseUrl}?${query}`;
  }
}
