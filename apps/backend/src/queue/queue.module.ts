import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from './queue.constants';
import { VideoGenerationProcessor } from './processors/video-generation.processor';
import { AIProviderModule } from '../modules/ai-provider/ai-provider.module';
import { CreditModule } from '../modules/credit/credit.module';

const queues = Object.values(QUEUES).map((name) => BullModule.registerQueue({ name }));

@Module({
  imports: [...queues, AIProviderModule, CreditModule],
  providers: [VideoGenerationProcessor],
  exports: [...queues],
})
export class QueueModule {}
