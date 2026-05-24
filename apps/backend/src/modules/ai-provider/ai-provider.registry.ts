import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIProviderType } from '@prisma/client';
import { HeyGenProvider } from './providers/heygen.provider';
import { ElevenLabsProvider } from './providers/elevenlabs.provider';
import { OpenAIProvider } from './providers/openai.provider';
import { MockProvider } from './providers/mock.provider';
import {
  IAvatarVideoProvider,
  IVoiceProvider,
  ITranscriptionProvider,
  IImageProvider,
  ILLMProvider,
} from './interfaces/ai-provider.interface';

@Injectable()
export class AIProviderRegistry {
  private readonly logger = new Logger(AIProviderRegistry.name);
  private readonly useMock: boolean;

  constructor(
    private config: ConfigService,
    private heygen: HeyGenProvider,
    private elevenlabs: ElevenLabsProvider,
    private openai: OpenAIProvider,
    private mock: MockProvider,
  ) {
    this.useMock = config.get<boolean>('aiProviders.useMock') ?? false;
    this.logger.log(`AI Provider Registry initialized. Mock mode: ${this.useMock}`);
  }

  getAvatarProvider(preference?: AIProviderType): IAvatarVideoProvider {
    if (this.useMock) return this.mock;
    if (preference === AIProviderType.HEYGEN || !preference) return this.heygen;
    this.logger.warn(`Avatar provider ${preference} not configured, falling back to HeyGen`);
    return this.heygen;
  }

  getVoiceProvider(preference?: AIProviderType): IVoiceProvider {
    if (this.useMock) return this.mock;
    if (preference === AIProviderType.ELEVENLABS || !preference) return this.elevenlabs;
    if (preference === AIProviderType.OPENAI_TTS) return this.openai as any;
    return this.elevenlabs;
  }

  getTranscriptionProvider(preference?: AIProviderType): ITranscriptionProvider {
    if (this.useMock) return this.mock;
    if (preference === AIProviderType.OPENAI || preference === AIProviderType.WHISPER || !preference) {
      return this.openai;
    }
    return this.openai;
  }

  getCaptionProvider(): any {
    if (this.useMock) return this.mock;
    return this.mock; // Replace with real provider when available
  }

  getImageProvider(preference?: AIProviderType): IImageProvider {
    if (this.useMock) return this.mock;
    return this.mock; // Replace with Stability AI or DALL-E provider
  }

  getLLMProvider(preference?: AIProviderType): ILLMProvider {
    if (this.useMock) return this.mock;
    return this.openai;
  }

  async getProviderHealth(): Promise<Record<string, boolean>> {
    const providers = [
      { name: 'heygen', provider: this.heygen },
      { name: 'elevenlabs', provider: this.elevenlabs },
      { name: 'openai', provider: this.openai },
    ];

    const results: Record<string, boolean> = {};
    await Promise.allSettled(
      providers.map(async ({ name, provider }) => {
        results[name] = await provider.isAvailable();
      }),
    );
    return results;
  }
}
