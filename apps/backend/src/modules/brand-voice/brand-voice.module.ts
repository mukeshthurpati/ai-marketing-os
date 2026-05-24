import { Module } from '@nestjs/common';
import { BrandVoiceService } from './brand-voice.service';
import { BrandVoiceController } from './brand-voice.controller';
import { AIProviderModule } from '../ai-provider/ai-provider.module';

@Module({
  imports: [AIProviderModule],
  controllers: [BrandVoiceController],
  providers: [BrandVoiceService],
  exports: [BrandVoiceService],
})
export class BrandVoiceModule {}
