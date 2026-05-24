'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link2, CheckCircle, AlertCircle, Loader2, RefreshCcw, Trash2, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../../../components/ui/glass-card';
import api from '../../../lib/api';
import { cn } from '../../../lib/utils';

const SOCIAL_PLATFORMS = [
  {
    id: 'INSTAGRAM',
    name: 'Instagram',
    icon: '📸',
    color: 'from-pink-500 to-purple-600',
    description: 'Publish Reels, Stories, and Feed posts',
    features: ['Reels', 'Stories', 'Feed Posts', 'Analytics'],
  },
  {
    id: 'FACEBOOK',
    name: 'Facebook',
    icon: '👥',
    color: 'from-blue-500 to-blue-600',
    description: 'Post videos, images, and schedule content',
    features: ['Videos', 'Images', 'Stories', 'Analytics'],
  },
  {
    id: 'YOUTUBE',
    name: 'YouTube',
    icon: '▶️',
    color: 'from-red-500 to-red-600',
    description: 'Upload and manage YouTube videos and Shorts',
    features: ['Videos', 'Shorts', 'Analytics'],
  },
  {
    id: 'LINKEDIN',
    name: 'LinkedIn',
    icon: '💼',
    color: 'from-blue-600 to-blue-700',
    description: 'Share professional content and thought leadership',
    features: ['Posts', 'Videos', 'Documents', 'Analytics'],
  },
  {
    id: 'TWITTER',
    name: 'Twitter / X',
    icon: '🐦',
    color: 'from-sky-400 to-sky-500',
    description: 'Post tweets, threads, and video content',
    features: ['Tweets', 'Threads', 'Videos'],
  },
  {
    id: 'PINTEREST',
    name: 'Pinterest',
    icon: '📌',
    color: 'from-red-400 to-red-500',
    description: 'Pin images and videos to boards',
    features: ['Pins', 'Video Pins'],
  },
  {
    id: 'TIKTOK',
    name: 'TikTok',
    icon: '🎵',
    color: 'from-gray-800 to-gray-900',
    description: 'Publish short-form videos to TikTok',
    features: ['Videos', 'Analytics'],
  },
  {
    id: 'GOOGLE_BUSINESS',
    name: 'Google Business',
    icon: '🏢',
    color: 'from-green-500 to-teal-500',
    description: 'Post updates to your Google Business profile',
    features: ['Updates', 'Photos', 'Events'],
  },
  {
    id: 'WHATSAPP',
    name: 'WhatsApp Business',
    icon: '💬',
    color: 'from-green-500 to-green-600',
    description: 'Send broadcasts and marketing messages',
    features: ['Broadcasts', 'Templates', 'Campaigns'],
  },
];

const CRM_PLATFORMS = [
  {
    id: 'HUBSPOT',
    name: 'HubSpot',
    icon: '🔶',
    color: 'from-orange-500 to-orange-600',
    description: 'Sync leads and contacts with HubSpot CRM',
    features: ['Contacts', 'Deals', 'Campaigns'],
  },
  {
    id: 'ZOHO',
    name: 'Zoho CRM',
    icon: '🔵',
    color: 'from-blue-500 to-indigo-600',
    description: 'Connect with Zoho for leads and deals',
    features: ['Leads', 'Contacts', 'Deals'],
  },
];

function IntegrationCard({ platform, integration, onConnect, onDisconnect, isConnecting }: {
  platform: typeof SOCIAL_PLATFORMS[0];
  integration?: any;
  onConnect: (id: string) => void;
  onDisconnect: (id: string, integrationId: string) => void;
  isConnecting: string | null;
}) {
  const isConnected = integration?.status === 'CONNECTED';
  const isError = integration?.status === 'ERROR';

  return (
    <GlassCard className="flex flex-col">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-xl', platform.color)}>
            {platform.icon}
          </div>
          <div>
            <div className="font-semibold text-foreground text-sm">{platform.name}</div>
            {isConnected && (
              <div className="flex items-center gap-1 text-xs text-green-400">
                <CheckCircle className="h-3 w-3" /> Connected
              </div>
            )}
            {isError && (
              <div className="flex items-center gap-1 text-xs text-red-400">
                <AlertCircle className="h-3 w-3" /> Error
              </div>
            )}
            {!isConnected && !isError && (
              <div className="text-xs text-muted-foreground">Not connected</div>
            )}
          </div>
        </div>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">{platform.description}</p>

      <div className="mb-4 flex flex-wrap gap-1">
        {platform.features.map((f) => (
          <span key={f} className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-muted-foreground">{f}</span>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2">
        {isConnected ? (
          <>
            <button
              onClick={() => onDisconnect(platform.id, integration.id)}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Disconnect
            </button>
            <button className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-all">
              <RefreshCcw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </>
        ) : (
          <button
            onClick={() => onConnect(platform.id)}
            disabled={isConnecting === platform.id}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all disabled:opacity-50',
              `bg-gradient-to-r ${platform.color}`,
            )}
          >
            {isConnecting === platform.id ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            Connect
          </button>
        )}
      </div>
    </GlassCard>
  );
}

export default function IntegrationsPage() {
  const queryClient = useQueryClient();
  const [isConnecting, setIsConnecting] = useState<string | null>(null);

  const { data: integrationData } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.integrations.list() as any,
    staleTime: 30000,
  });

  const integrations: any[] = (integrationData as any)?.data ?? [];

  const getIntegration = (providerId: string) =>
    integrations.find((i) => i.provider === providerId);

  const handleConnect = async (providerId: string) => {
    setIsConnecting(providerId);
    try {
      const res: any = await api.integrations.connect(providerId, {});
      if (res?.data?.authUrl) {
        window.open(res.data.authUrl, '_blank', 'width=600,height=700');
        toast.success(`Connecting ${providerId}...`);
      } else {
        toast.error('Could not initiate OAuth flow');
      }
    } catch (error: any) {
      toast.error(error.message || `Failed to connect ${providerId}`);
    } finally {
      setIsConnecting(null);
    }
  };

  const handleDisconnect = async (providerId: string, integrationId: string) => {
    try {
      await api.integrations.disconnect(providerId);
      toast.success(`${providerId} disconnected`);
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    } catch (error: any) {
      toast.error(error.message || 'Failed to disconnect');
    }
  };

  return (
    <div className="min-h-full p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Integrations</h1>
        <p className="mt-1 text-sm text-muted-foreground">Connect your social media and CRM platforms</p>
      </div>

      {/* Social */}
      <div className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Social Media</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIAL_PLATFORMS.map((platform) => (
            <IntegrationCard
              key={platform.id}
              platform={platform}
              integration={getIntegration(platform.id)}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              isConnecting={isConnecting}
            />
          ))}
        </div>
      </div>

      {/* CRM */}
      <div>
        <h2 className="mb-4 text-sm font-semibold text-foreground">CRM & Marketing</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CRM_PLATFORMS.map((platform) => (
            <IntegrationCard
              key={platform.id}
              platform={platform}
              integration={getIntegration(platform.id)}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              isConnecting={isConnecting}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
