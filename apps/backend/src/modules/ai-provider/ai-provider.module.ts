import { Module } from '@nestjs/common';
import { AIProviderRegistry } from './ai-provider.registry';
import { HeyGenProvider } from './providers/heygen.provider';
import { ElevenLabsProvider } from './providers/elevenlabs.provider';
import { OpenAIProvider } from './providers/openai.provider';
import { MockProvider } from './providers/mock.provider';

@Module({
  providers: [
    AIProviderRegistry,
    HeyGenProvider,
    ElevenLabsProvider,
    OpenAIProvider,
    MockProvider,
  ],
  exports: [AIProviderRegistry],
})
export class AIProviderModule {}
