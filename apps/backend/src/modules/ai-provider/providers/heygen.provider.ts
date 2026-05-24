import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIProviderType } from '@prisma/client';
import { BaseProvider } from './base.provider';
import {
  IAvatarVideoProvider,
  AvatarVideoInput,
  ProviderJobResult,
  ProviderJobStatus,
} from '../interfaces/ai-provider.interface';

@Injectable()
export class HeyGenProvider extends BaseProvider implements IAvatarVideoProvider {
  readonly providerType = AIProviderType.HEYGEN;

  constructor(private config: ConfigService) {
    super('HeyGenProvider', 'https://api.heygen.com/v2', {
      'X-Api-Key': config.get<string>('aiProviders.heygen.apiKey') ?? '',
    });
  }

  async createAvatarVideo(input: AvatarVideoInput): Promise<ProviderJobResult> {
    const { data } = await this.request<any>({
      method: 'POST',
      url: '/video/generate',
      data: {
        video_inputs: [{
          character: {
            type: 'avatar',
            avatar_id: input.avatarId,
            avatar_style: 'normal',
          },
          voice: {
            type: 'text',
            input_text: input.script,
            voice_id: input.voiceId,
          },
          background: { type: 'color', value: '#000000' },
        }],
        dimension: this.mapAspectRatio(input.aspectRatio),
        caption: false,
        callback_id: input.jobId,
      },
    });

    return {
      providerJobId: data.video_id,
      status: 'processing',
      estimatedCompletionSeconds: 120,
    };
  }

  async getJobStatus(providerJobId: string): Promise<ProviderJobStatus> {
    const { data } = await this.request<any>({
      method: 'GET',
      url: `/video/${providerJobId}`,
    });

    const statusMap: Record<string, 'processing' | 'completed' | 'failed'> = {
      pending: 'processing',
      processing: 'processing',
      completed: 'completed',
      failed: 'failed',
    };

    return {
      providerJobId,
      status: statusMap[data.status] ?? 'processing',
      outputUrl: data.video_url,
      errorMessage: data.error?.message,
      progress: data.progress ?? 0,
    };
  }

  async listAvatars(page = 1): Promise<any[]> {
    const { data } = await this.request<any>({
      method: 'GET',
      url: '/avatars',
      params: { page, limit: 50 },
    });
    return data.avatars ?? [];
  }

  async listVoices(language?: string): Promise<any[]> {
    const { data } = await this.request<any>({
      method: 'GET',
      url: '/voices',
      params: { language },
    });
    return data.voices ?? [];
  }

  protected async healthCheck(): Promise<void> {
    await this.request({ method: 'GET', url: '/user/remaining_quota' });
  }

  private mapAspectRatio(ratio?: string): { width: number; height: number } {
    const ratios: Record<string, { width: number; height: number }> = {
      '16:9': { width: 1280, height: 720 },
      '9:16': { width: 720, height: 1280 },
      '1:1': { width: 1024, height: 1024 },
      '4:5': { width: 864, height: 1080 },
    };
    return ratios[ratio ?? '9:16'] ?? ratios['9:16'];
  }
}
