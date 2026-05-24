import { Injectable, Logger } from '@nestjs/common';
import { AIProviderType } from '@prisma/client';
import {
  IAvatarVideoProvider,
  IVoiceProvider,
  ITranscriptionProvider,
  ICaptionProvider,
  IImageProvider,
  ILLMProvider,
  AvatarVideoInput,
  VoiceoverInput,
  TranscriptionInput,
  CaptionInput,
  ThumbnailInput,
  ScriptGenerationInput,
  ProviderJobResult,
  ProviderJobStatus,
  VoiceoverResult,
  TranscriptionResult,
  CaptionResult,
  ThumbnailResult,
  ScriptResult,
} from '../interfaces/ai-provider.interface';
import { v4 as uuid } from 'uuid';

/**
 * Mock provider for development/testing.
 * Returns realistic-looking fake data without making real API calls.
 * Enable by setting ENABLE_MOCK_AI_PROVIDERS=true.
 */
@Injectable()
export class MockProvider
  implements IAvatarVideoProvider, IVoiceProvider, ITranscriptionProvider, ICaptionProvider, IImageProvider, ILLMProvider
{
  readonly providerType = AIProviderType.MOCK;
  private readonly logger = new Logger(MockProvider.name);

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async createAvatarVideo(input: AvatarVideoInput): Promise<ProviderJobResult> {
    this.logger.log(`[MOCK] Creating avatar video for job ${input.jobId}`);
    await this.delay(500);
    return {
      providerJobId: `mock_${uuid()}`,
      status: 'processing',
      estimatedCompletionSeconds: 10,
    };
  }

  async getJobStatus(providerJobId: string): Promise<ProviderJobStatus> {
    await this.delay(200);
    // Simulate completion after a few polls
    const isComplete = Math.random() > 0.3;
    return {
      providerJobId,
      status: isComplete ? 'completed' : 'processing',
      outputUrl: isComplete ? 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' : undefined,
      progress: isComplete ? 100 : Math.floor(Math.random() * 80),
    };
  }

  async listAvatars(): Promise<any[]> {
    return [
      { id: 'avatar_professional_male_01', name: 'Raj (Professional)', gender: 'male', style: 'professional', thumbnailUrl: 'https://placehold.co/200x200?text=Raj' },
      { id: 'avatar_professional_female_01', name: 'Priya (Professional)', gender: 'female', style: 'professional', thumbnailUrl: 'https://placehold.co/200x200?text=Priya' },
      { id: 'avatar_casual_male_01', name: 'Arjun (Casual)', gender: 'male', style: 'casual', thumbnailUrl: 'https://placehold.co/200x200?text=Arjun' },
      { id: 'avatar_teacher_female_01', name: 'Meera (Teacher)', gender: 'female', style: 'educational', thumbnailUrl: 'https://placehold.co/200x200?text=Meera' },
    ];
  }

  async listVoices(language?: string): Promise<any[]> {
    const voices = [
      { id: 'voice_hi_male_01', name: 'Aman (Hindi)', language: 'hi', gender: 'male', style: 'professional' },
      { id: 'voice_hi_female_01', name: 'Anika (Hindi)', language: 'hi', gender: 'female', style: 'friendly' },
      { id: 'voice_en_male_01', name: 'Alex (English)', language: 'en', gender: 'male', style: 'professional' },
      { id: 'voice_en_female_01', name: 'Sarah (English)', language: 'en', gender: 'female', style: 'conversational' },
      { id: 'voice_te_male_01', name: 'Aravind (Telugu)', language: 'te', gender: 'male', style: 'professional' },
      { id: 'voice_ta_female_01', name: 'Kavya (Tamil)', language: 'ta', gender: 'female', style: 'friendly' },
    ];
    return language ? voices.filter((v) => v.language === language) : voices;
  }

  async createVoiceover(input: VoiceoverInput): Promise<VoiceoverResult> {
    this.logger.log(`[MOCK] Generating voiceover for job ${input.jobId}`);
    await this.delay(800);
    const wordCount = input.text.split(' ').length;
    return {
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      durationSeconds: Math.ceil(wordCount / 2.5),
    };
  }

  async transcribe(input: TranscriptionInput): Promise<TranscriptionResult> {
    await this.delay(1000);
    return {
      transcript: 'This is a mock transcription of the uploaded video content. The AI has processed your video and generated this sample text.',
      words: [
        { word: 'This', start: 0.0, end: 0.3, confidence: 0.99 },
        { word: 'is', start: 0.3, end: 0.5, confidence: 0.99 },
        { word: 'a', start: 0.5, end: 0.6, confidence: 0.99 },
        { word: 'mock', start: 0.6, end: 0.9, confidence: 0.98 },
      ],
      language: input.language ?? 'en',
    };
  }

  async generateCaptions(input: CaptionInput): Promise<CaptionResult> {
    await this.delay(500);
    return {
      captions: [
        { text: 'Welcome to our amazing product', start: 0, end: 2.5 },
        { text: 'that will transform your business', start: 2.5, end: 5.0 },
        { text: 'Get started today!', start: 5.0, end: 7.0 },
      ],
      srtContent: '1\n00:00:00,000 --> 00:00:02,500\nWelcome to our amazing product\n',
      vttContent: 'WEBVTT\n\n00:00:00.000 --> 00:00:02.500\nWelcome to our amazing product\n',
    };
  }

  async generateThumbnail(input: ThumbnailInput): Promise<ThumbnailResult> {
    await this.delay(600);
    const count = input.count ?? 3;
    return {
      imageUrls: Array.from({ length: count }, (_, i) =>
        `https://placehold.co/${input.width ?? 1280}x${input.height ?? 720}?text=Thumbnail+${i + 1}`,
      ),
    };
  }

  async generateScript(input: ScriptGenerationInput): Promise<ScriptResult> {
    await this.delay(1000);
    const lang = input.language;
    return {
      script: lang === 'hi'
        ? `नमस्ते! आज हम बात करेंगे ${input.topic} के बारे में। यह आपके business के लिए बहुत important है।`
        : `Hello! Today we're talking about ${input.topic}. This is incredibly important for your business.`,
      hook: lang === 'hi'
        ? `क्या आप जानते हैं ${input.topic} आपकी life बदल सकता है?`
        : `Did you know ${input.topic} could change your life?`,
      title: `${input.topic} — Complete Guide`,
      hashtags: ['#business', `#${input.topic.replace(/\s/g, '')}`, '#marketing', '#india', '#growth'],
      cta: lang === 'hi' ? 'अभी शुरू करें!' : 'Get started today!',
      scenes: [
        { id: 1, text: 'Hook - grab attention', duration: 5, visual: 'Close-up face, urgent expression' },
        { id: 2, text: 'Problem statement', duration: 10, visual: 'Before state - frustrated person' },
        { id: 3, text: 'Solution reveal', duration: 15, visual: 'Product demonstration' },
        { id: 4, text: 'Benefits', duration: 15, visual: 'Happy customer testimonial' },
        { id: 5, text: 'Call to action', duration: 5, visual: 'Link in bio text overlay' },
      ],
    };
  }

  async generateCaption(platform: string, topic: string, language: string): Promise<string> {
    await this.delay(400);
    if (language === 'hi') {
      return `${topic} के बारे में यह जानकारी आपके काम आएगी! 🚀\n\nआज से शुरुआत करें और अपने business को नई ऊंचाइयों पर ले जाएं।\n\n#business #india #growth #success`;
    }
    return `Everything you need to know about ${topic}! 🚀\n\nStart today and take your ${platform} presence to the next level.\n\n#business #growth #marketing`;
  }

  async generateHook(topic: string, language: string): Promise<string[]> {
    await this.delay(300);
    if (language === 'hi') {
      return [
        `${topic} के बारे में यह बात कोई नहीं बताएगा...`,
        `अगर आप ${topic} में सफल होना चाहते हैं, तो यह video देखना जरूरी है`,
        `मैंने ${topic} से ₹1 लाख कमाए — यहां बताया है कैसे`,
      ];
    }
    return [
      `Nobody tells you this about ${topic}...`,
      `If you want to succeed with ${topic}, watch this first`,
      `I made ₹1L with ${topic} — here's exactly how`,
    ];
  }

  private delay(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
  }
}
