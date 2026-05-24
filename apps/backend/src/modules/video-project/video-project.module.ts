import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { VideoProjectService } from './video-project.service';
import { VideoProjectController } from './video-project.controller';
import { CreditModule } from '../credit/credit.module';
import { AIProviderModule } from '../ai-provider/ai-provider.module';
import { QUEUES } from '../../queue/queue.constants';

@Module({
  imports: [
    BullModule.registerQueue({ name: QUEUES.VIDEO_GENERATION }),
    BullModule.registerQueue({ name: QUEUES.PREVIEW_GENERATION }),
    CreditModule,
    AIProviderModule,
  ],
  controllers: [VideoProjectController],
  providers: [VideoProjectService],
  exports: [VideoProjectService],
})
export class VideoProjectModule {}
