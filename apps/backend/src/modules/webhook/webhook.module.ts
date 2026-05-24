import { Module } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';
import { CreditModule } from '../credit/credit.module';
import { VideoGenerationProcessor } from '../../queue/processors/video-generation.processor';
import { AIProviderModule } from '../ai-provider/ai-provider.module';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from '../../queue/queue.constants';

@Module({
  imports: [
    CreditModule,
    AIProviderModule,
    BullModule.registerQueue({ name: QUEUES.VIDEO_GENERATION }),
    BullModule.registerQueue({ name: QUEUES.PREVIEW_GENERATION }),
  ],
  controllers: [WebhookController],
  providers: [WebhookService, VideoGenerationProcessor],
  exports: [WebhookService],
})
export class WebhookModule {}
