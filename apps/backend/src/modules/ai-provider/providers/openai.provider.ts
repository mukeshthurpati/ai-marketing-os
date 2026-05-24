import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AIProviderType } from '@prisma/client';
import { BaseProvider } from './base.provider';
import {
  ILLMProvider,
  ITranscriptionProvider,
  ScriptGenerationInput,
  ScriptResult,
  TranscriptionInput,
  TranscriptionResult,
} from '../interfaces/ai-provider.interface';

@Injectable()
export class OpenAIProvider extends BaseProvider implements ILLMProvider, ITranscriptionProvider {
  readonly providerType = AIProviderType.OPENAI;

  constructor(private config: ConfigService) {
    super('OpenAIProvider', 'https://api.openai.com/v1', {
      'Authorization': `Bearer ${config.get<string>('aiProviders.openai.apiKey') ?? ''}`,
    });
  }

  async generateScript(input: ScriptGenerationInput): Promise<ScriptResult> {
    const systemPrompt = this.buildSystemPrompt(input);
    const userPrompt = this.buildUserPrompt(input);

    const { choices } = await this.request<any>({
      method: 'POST',
      url: '/chat/completions',
      data: {
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.8,
        max_tokens: 2000,
      },
    });

    try {
      const parsed = JSON.parse(choices[0].message.content);
      return {
        script: parsed.script ?? '',
        hook: parsed.hook ?? '',
        title: parsed.title ?? '',
        hashtags: parsed.hashtags ?? [],
        cta: parsed.cta ?? '',
        scenes: parsed.scenes ?? [],
      };
    } catch {
      return {
        script: choices[0].message.content,
        hook: '',
        title: input.topic,
        hashtags: [],
        cta: 'Watch now',
      };
    }
  }

  async generateCaption(platform: string, topic: string, language: string, brandVoice?: string): Promise<string> {
    const platformGuides: Record<string, string> = {
      instagram: 'Instagram caption with emojis and line breaks, max 300 words',
      linkedin: 'LinkedIn professional post, thought leadership tone, max 500 words',
      twitter: 'Tweet max 280 characters, punchy and engaging',
      youtube: 'YouTube video description with timestamps and keywords',
      whatsapp: 'Casual WhatsApp message, friendly tone',
    };

    const { choices } = await this.request<any>({
      method: 'POST',
      url: '/chat/completions',
      data: {
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `Write a ${platformGuides[platform] ?? 'social media post'} in ${language} about: ${topic}.${brandVoice ? ` Brand voice: ${brandVoice}` : ''} Return only the caption text.`,
        }],
        temperature: 0.9,
        max_tokens: 800,
      },
    });

    return choices[0].message.content.trim();
  }

  async generateHook(topic: string, language: string): Promise<string[]> {
    const { choices } = await this.request<any>({
      method: 'POST',
      url: '/chat/completions',
      data: {
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `Generate 5 viral video hooks in ${language} for this topic: "${topic}". Return as JSON array of strings.`,
        }],
        response_format: { type: 'json_object' },
        temperature: 1.0,
        max_tokens: 500,
      },
    });

    try {
      const parsed = JSON.parse(choices[0].message.content);
      return parsed.hooks ?? parsed.results ?? [];
    } catch {
      return [];
    }
  }

  async transcribe(input: TranscriptionInput): Promise<TranscriptionResult> {
    // Whisper API — send audio file
    const { data } = await this.request<any>({
      method: 'POST',
      url: '/audio/transcriptions',
      data: {
        file: input.audioUrl,
        model: 'whisper-1',
        language: input.language,
        response_format: input.wordTimestamps ? 'verbose_json' : 'json',
        timestamp_granularities: input.wordTimestamps ? ['word'] : undefined,
      },
    });

    return {
      transcript: data.text ?? '',
      words: data.words ?? [],
      language: data.language ?? input.language ?? 'en',
    };
  }

  protected async healthCheck(): Promise<void> {
    await this.request({ method: 'GET', url: '/models?limit=1' });
  }

  private buildSystemPrompt(input: ScriptGenerationInput): string {
    return `You are an expert ${input.language} video scriptwriter for ${input.platform ?? 'social media'}.
${input.brandVoice ? `Brand voice: ${input.brandVoice}` : ''}
Always respond in JSON format with keys: script, hook, title, hashtags (array), cta, scenes (array of {id, text, duration, visual}).
Write in ${input.language}. Be conversational, engaging, and optimized for video.`;
  }

  private buildUserPrompt(input: ScriptGenerationInput): string {
    return `Create a ${input.type} video script about: "${input.topic}"
Target duration: ${input.duration ?? 60} seconds
Tone: ${input.tone ?? 'engaging and educational'}
Language: ${input.language}

Include:
- A strong hook (first 3 seconds)
- Main content with scenes
- Clear CTA at the end
- Relevant hashtags`;
  }
}
