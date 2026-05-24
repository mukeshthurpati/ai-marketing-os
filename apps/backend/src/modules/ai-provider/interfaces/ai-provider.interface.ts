import { AIProviderType } from '@prisma/client';

// ================================================
// INPUT/OUTPUT TYPES
// ================================================

export interface AvatarVideoInput {
  avatarId: string;
  script: string;
  voiceId?: string;
  language: string;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  background?: string;
  webhookUrl?: string;
  tenantId: string;
  userId: string;
  jobId: string;
}

export interface VoiceoverInput {
  text: string;
  voiceId: string;
  language: string;
  speed?: number;
  pitch?: number;
  style?: string;
  tenantId: string;
  jobId: string;
}

export interface TranscriptionInput {
  audioUrl: string;
  language?: string;
  wordTimestamps?: boolean;
  speakerDiarization?: boolean;
  tenantId: string;
  jobId: string;
}

export interface CaptionInput {
  videoUrl: string;
  language: string;
  style?: CaptionStyle;
  tenantId: string;
  jobId: string;
}

export interface CaptionStyle {
  font?: string;
  color?: string;
  background?: string;
  position?: 'top' | 'center' | 'bottom';
  size?: 'small' | 'medium' | 'large';
  animation?: 'none' | 'fade' | 'pop';
  highlightWords?: boolean;
}

export interface ThumbnailInput {
  prompt: string;
  style?: string;
  width?: number;
  height?: number;
  count?: number;
  referenceImageUrl?: string;
  tenantId: string;
  jobId: string;
}

export interface TranslationInput {
  videoUrl: string;
  sourceLanguage: string;
  targetLanguage: string;
  voiceId?: string;
  preserveTiming?: boolean;
  tenantId: string;
  jobId: string;
}

export interface LipSyncInput {
  videoUrl: string;
  audioUrl: string;
  tenantId: string;
  jobId: string;
}

export interface ScriptGenerationInput {
  topic: string;
  type: string;
  language: string;
  tone?: string;
  duration?: number;
  brandVoice?: string;
  platform?: string;
}

// ================================================
// OUTPUT TYPES
// ================================================

export interface ProviderJobResult {
  providerJobId: string;
  status: 'processing' | 'completed' | 'failed';
  outputUrl?: string;
  estimatedCompletionSeconds?: number;
}

export interface ProviderJobStatus {
  providerJobId: string;
  status: 'processing' | 'completed' | 'failed';
  outputUrl?: string;
  errorMessage?: string;
  progress?: number;
}

export interface VoiceoverResult {
  audioUrl: string;
  durationSeconds: number;
}

export interface TranscriptionResult {
  transcript: string;
  words: Array<{ word: string; start: number; end: number; confidence: number }>;
  language: string;
}

export interface CaptionResult {
  captions: Array<{ text: string; start: number; end: number }>;
  srtContent: string;
  vttContent: string;
}

export interface ThumbnailResult {
  imageUrls: string[];
}

export interface ScriptResult {
  script: string;
  hook: string;
  title: string;
  hashtags: string[];
  cta: string;
  scenes?: Array<{ id: number; text: string; duration: number; visual: string }>;
}

// ================================================
// PROVIDER INTERFACES
// ================================================

export interface IAIProvider {
  readonly providerType: AIProviderType;
  readonly isAvailable: () => Promise<boolean>;
}

export interface IAvatarVideoProvider extends IAIProvider {
  createAvatarVideo(input: AvatarVideoInput): Promise<ProviderJobResult>;
  getJobStatus(providerJobId: string): Promise<ProviderJobStatus>;
  listAvatars(page?: number): Promise<any[]>;
  listVoices(language?: string): Promise<any[]>;
}

export interface IVoiceProvider extends IAIProvider {
  createVoiceover(input: VoiceoverInput): Promise<VoiceoverResult>;
  listVoices(language?: string): Promise<any[]>;
  cloneVoice?(audioSampleUrl: string, name: string): Promise<{ voiceId: string }>;
}

export interface ITranscriptionProvider extends IAIProvider {
  transcribe(input: TranscriptionInput): Promise<TranscriptionResult>;
}

export interface ICaptionProvider extends IAIProvider {
  generateCaptions(input: CaptionInput): Promise<CaptionResult>;
}

export interface IImageProvider extends IAIProvider {
  generateThumbnail(input: ThumbnailInput): Promise<ThumbnailResult>;
}

export interface IDubbingProvider extends IAIProvider {
  translateVideo(input: TranslationInput): Promise<ProviderJobResult>;
  getJobStatus(providerJobId: string): Promise<ProviderJobStatus>;
}

export interface ILipSyncProvider extends IAIProvider {
  createLipSync(input: LipSyncInput): Promise<ProviderJobResult>;
  getJobStatus(providerJobId: string): Promise<ProviderJobStatus>;
}

export interface ILLMProvider extends IAIProvider {
  generateScript(input: ScriptGenerationInput): Promise<ScriptResult>;
  generateCaption(platform: string, topic: string, language: string, brandVoice?: string): Promise<string>;
  generateHook(topic: string, language: string): Promise<string[]>;
}
