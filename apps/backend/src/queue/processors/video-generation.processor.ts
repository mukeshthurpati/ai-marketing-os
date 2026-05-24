import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, Injectable } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { AIProviderRegistry } from '../../modules/ai-provider/ai-provider.registry';
import { CreditService } from '../../modules/credit/credit.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { QUEUES } from '../queue.constants';
import { VideoJobStatus, AIProviderType } from '@prisma/client';

export interface VideoGenerationJobData {
  jobId: string;
  tenantId: string;
  userId: string;
  projectId?: string;
  type: string;
  avatarId?: string;
  voiceId?: string;
  script: string;
  language: string;
  aspectRatio?: string;
  creditsReserved: number;
  isPreview?: boolean;
  preferredProvider?: AIProviderType;
}

@Injectable()
@Processor(QUEUES.VIDEO_GENERATION, { concurrency: 3 })
export class VideoGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(VideoGenerationProcessor.name);

  constructor(
    private prisma: PrismaService,
    private registry: AIProviderRegistry,
    private creditService: CreditService,
    private events: EventEmitter2,
  ) {
    super();
  }

  async process(job: Job<VideoGenerationJobData>) {
    const { jobId, tenantId, userId, creditsReserved, isPreview } = job.data;
    this.logger.log(`Processing video generation job ${jobId} for tenant ${tenantId}`);

    try {
      // Mark job as processing
      await this.updateJobStatus(jobId, VideoJobStatus.PROCESSING, { startedAt: new Date() });
      this.events.emit('job.status', { jobId, tenantId, status: 'processing', progress: 0 });

      // Get provider
      const provider = this.registry.getAvatarProvider(job.data.preferredProvider);

      // Create the generation request
      const apiUrl = process.env.API_URL ?? 'http://localhost:3001';
      const result = await provider.createAvatarVideo({
        avatarId: job.data.avatarId ?? 'avatar_professional_male_01',
        script: job.data.script,
        voiceId: job.data.voiceId,
        language: job.data.language,
        aspectRatio: job.data.aspectRatio as any,
        webhookUrl: `${apiUrl}/api/v1/webhooks/heygen`,
        tenantId,
        userId,
        jobId,
      });

      // Update with provider job ID, set to waiting for webhook
      await this.updateJobStatus(jobId, VideoJobStatus.WAITING_FOR_WEBHOOK, {
        provider: provider.providerType,
        providerJobId: result.providerJobId,
      });
      this.events.emit('job.status', { jobId, tenantId, status: 'waiting_for_webhook', progress: 30 });

      // If mock provider, poll for completion immediately
      if (provider.providerType === 'MOCK') {
        await this.pollUntilComplete(jobId, tenantId, userId, provider, result.providerJobId, creditsReserved);
      }

      return { providerJobId: result.providerJobId };
    } catch (error: any) {
      this.logger.error(`Video generation job ${jobId} failed: ${error.message}`, error.stack);
      await this.handleJobFailure(jobId, tenantId, userId, creditsReserved, error.message);
      throw error;
    }
  }

  private async pollUntilComplete(
    jobId: string,
    tenantId: string,
    userId: string,
    provider: any,
    providerJobId: string,
    creditsReserved: number,
  ) {
    const maxPolls = 20;
    for (let i = 0; i < maxPolls; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const status = await provider.getJobStatus(providerJobId);
      const progress = Math.min(30 + (i / maxPolls) * 60, 90);
      this.events.emit('job.status', { jobId, tenantId, status: 'processing', progress });

      if (status.status === 'completed' && status.outputUrl) {
        await this.handleJobSuccess(jobId, tenantId, userId, creditsReserved, status.outputUrl);
        return;
      }
      if (status.status === 'failed') {
        await this.handleJobFailure(jobId, tenantId, userId, creditsReserved, status.errorMessage ?? 'Generation failed');
        return;
      }
    }
    await this.handleJobFailure(jobId, tenantId, userId, creditsReserved, 'Generation timed out');
  }

  async handleJobSuccess(jobId: string, tenantId: string, userId: string, creditsReserved: number, outputUrl: string) {
    await this.prisma.$transaction(async (tx) => {
      await tx.videoJob.update({
        where: { id: jobId },
        data: {
          status: VideoJobStatus.COMPLETED,
          outputUrl,
          creditsUsed: creditsReserved,
          completedAt: new Date(),
        },
      });
    });

    // Permanently deduct credits on success
    await this.creditService.deductCredits(
      tenantId, userId, creditsReserved,
      'Video generation completed', jobId,
    );

    this.events.emit('job.status', { jobId, tenantId, status: 'completed', progress: 100, outputUrl });
    this.events.emit('video.generated', { jobId, tenantId, userId, outputUrl });
    this.logger.log(`Job ${jobId} completed successfully`);
  }

  async handleJobFailure(jobId: string, tenantId: string, userId: string, creditsReserved: number, errorMessage: string) {
    await this.prisma.videoJob.update({
      where: { id: jobId },
      data: {
        status: VideoJobStatus.FAILED,
        errorMessage,
        completedAt: new Date(),
      },
    });

    // Auto-refund credits on failure
    if (creditsReserved > 0) {
      await this.creditService.refundCredits(
        tenantId, userId, creditsReserved,
        `Auto-refund: Video generation failed - ${errorMessage}`, jobId,
      );
      await this.prisma.videoJob.update({ where: { id: jobId }, data: { status: VideoJobStatus.REFUNDED } });
    }

    this.events.emit('job.status', { jobId, tenantId, status: 'failed', errorMessage });
    this.events.emit('job.failed', { jobId, tenantId, userId, errorMessage });
  }

  private async updateJobStatus(jobId: string, status: VideoJobStatus, extra: Record<string, any> = {}) {
    await this.prisma.videoJob.update({ where: { id: jobId }, data: { status, ...extra } });
  }
}
