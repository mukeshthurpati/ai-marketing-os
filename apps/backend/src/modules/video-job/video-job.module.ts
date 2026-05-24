import { Module } from '@nestjs/common';
import { VideoJobService } from './video-job.service';
import { VideoJobController } from './video-job.controller';

@Module({
  controllers: [VideoJobController],
  providers: [VideoJobService],
  exports: [VideoJobService],
})
export class VideoJobModule {}
