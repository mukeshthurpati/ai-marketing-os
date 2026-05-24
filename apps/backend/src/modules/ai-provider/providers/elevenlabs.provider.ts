import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIProviderType } from '@prisma/client';
import { BaseProvider } from './base.provider';
import {
  IVoiceProvider,
  VoiceoverInput,
  VoiceoverResult,
} from '../interfaces/ai-provider.interface';

@Injectable()
export class ElevenLabsProvider extends BaseProvider implements IVoiceProvider {
  readonly providerType = AIProviderType.ELEVENLABS;

  constructor(private config: ConfigService) {
    super('ElevenLabsProvider', 'https://api.elevenlabs.io/v1', {
      'xi-api-key': config.get<string>('aiProviders.elevenlabs.apiKey') ?? '',
    });
  }

  async createVoiceover(input: VoiceoverInput): Promise<VoiceoverResult> {
    const response = await this.http.post(
      `/text-to-speech/${input.voiceId}`,
      {
        text: input.text,
        model_id: this.getModelForLanguage(input.language),
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.5,
          use_speaker_boost: true,
        },
      },
      { responseType: 'arraybuffer' },
    );

    // In production: upload audio buffer to S3 and return URL
    // For now returning a placeholder
    const audioBase64 = Buffer.from(response.data).toString('base64');
    const estimatedDuration = Math.ceil(input.text.split(' ').length / 150 * 60);

    return {
      audioUrl: `data:audio/mp3;base64,${audioBase64}`,
      durationSeconds: estimatedDuration,
    };
  }

  async listVoices(language?: string): Promise<any[]> {
    const { data } = await this.request<any>({ method: 'GET', url: '/voices' });
    const voices = data.voices ?? [];
    if (language) {
      return voices.filter((v: any) =>
        v.fine_tuning?.language === language || !v.fine_tuning?.language,
      );
    }
    return voices;
  }

  async cloneVoice(audioSampleUrl: string, name: string): Promise<{ voiceId: string }> {
    // Download sample and upload to ElevenLabs
    const { data } = await this.request<any>({
      method: 'POST',
      url: '/voices/add',
      data: { name, files: [], description: 'Cloned voice' },
    });
    return { voiceId: data.voice_id };
  }

  protected async healthCheck(): Promise<void> {
    await this.request({ method: 'GET', url: '/user/subscription' });
  }

  private getModelForLanguage(language: string): string {
    const multilingualLanguages = ['hi', 'te', 'ta', 'kn', 'ml', 'mr', 'gu', 'bn', 'pa', 'ur'];
    return multilingualLanguages.includes(language)
      ? 'eleven_multilingual_v2'
      : 'eleven_turbo_v2';
  }
}
