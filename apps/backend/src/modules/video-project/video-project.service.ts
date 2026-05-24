import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { CreditService, CREDIT_COSTS } from '../credit/credit.service';
import { AIProviderRegistry } from '../ai-provider/ai-provider.registry';
import { QUEUES, JOB_NAMES } from '../../queue/queue.constants';
import { VideoJobStatus, VideoJobType } from '@prisma/client';

export interface CreateProjectDto {
  title: string;
  type: VideoJobType;
  script?: string;
  language?: string;
  aspectRatio?: string;
  avatarId?: string;
  voiceId?: string;
  templateId?: string;
  brandKitId?: string;
}

export interface GenerateVideoOptions {
  isPreview: boolean;
  durationMinutes?: number;
}

@Injectable()
export class VideoProjectService {
  constructor(
    private prisma: PrismaService,
    private creditService: CreditService,
    private registry: AIProviderRegistry,
    @InjectQueue(QUEUES.VIDEO_GENERATION) private videoQueue: Queue,
    @InjectQueue(QUEUES.PREVIEW_GENERATION) private previewQueue: Queue,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateProjectDto) {
    return this.prisma.videoProject.create({
      data: {
        tenantId,
        userId,
        title: dto.title,
        type: dto.type,
        script: dto.script,
        language: dto.language ?? 'hi',
        aspectRatio: dto.aspectRatio ?? '9:16',
        avatarId: dto.avatarId,
        voiceId: dto.voiceId,
        templateId: dto.templateId,
        brandKitId: dto.brandKitId,
        status: 'DRAFT',
      },
    });
  }

  async findAll(tenantId: string, page = 1, limit = 20, status?: string) {
    const where = { tenantId, deletedAt: null, ...(status && { status: status as any }) };
    const [projects, total] = await Promise.all([
      this.prisma.videoProject.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: { select: { jobs: true, exports: true } },
          jobs: { take: 1, orderBy: { createdAt: 'desc' }, select: { status: true, outputUrl: true, thumbnailUrl: true } },
        },
      }),
      this.prisma.videoProject.count({ where }),
    ]);
    return { projects, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(tenantId: string, projectId: string) {
    const project = await this.prisma.videoProject.findFirst({
      where: { id: projectId, tenantId, deletedAt: null },
      include: {
        jobs: { orderBy: { createdAt: 'desc' } },
        exports: true,
        thumbnails: true,
        captions: true,
        assets: true,
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(tenantId: string, userId: string, projectId: string, data: Partial<CreateProjectDto>) {
    const project = await this.findOne(tenantId, projectId);
    if (project.userId !== userId) {
      const member = await this.prisma.tenantMember.findUnique({
        where: { tenantId_userId: { tenantId, userId } },
      });
      if (!member || (member.role !== 'TENANT_OWNER' && member.role !== 'TENANT_ADMIN')) {
        throw new ForbiddenException('Not authorized to edit this project');
      }
    }

    return this.prisma.videoProject.update({
      where: { id: projectId },
      data: { ...data, updatedAt: new Date() },
    });
  }

  async generateScript(tenantId: string, userId: string, projectId: string) {
    const project = await this.findOne(tenantId, projectId);

    // Check and reserve credits for script generation
    const cost = 1;
    await this.creditService.reserveCredits(tenantId, userId, cost, 'Script generation', projectId);

    try {
      const llm = this.registry.getLLMProvider();
      const result = await llm.generateScript({
        topic: project.title,
        type: project.type,
        language: project.language,
        duration: 60,
      });

      // Update project with generated script
      await this.prisma.videoProject.update({
        where: { id: projectId },
        data: {
          script: result.script,
          hook: result.hook,
          sceneBreakdown: result.scenes as any,
        },
      });

      // Deduct credits
      await this.creditService.deductCredits(tenantId, userId, cost, 'Script generation', projectId);

      return result;
    } catch (error) {
      await this.creditService.refundCredits(tenantId, userId, cost, 'Script generation failed', projectId);
      throw error;
    }
  }

  async generateVideo(tenantId: string, userId: string, projectId: string, options: GenerateVideoOptions) {
    const project = await this.findOne(tenantId, projectId);
    if (!project.script) throw new ForbiddenException('Please add a script before generating');

    const durationMin = options.durationMinutes ?? 1;
    const costKey = 'AVATAR_VIDEO_PER_MINUTE';
    const costs = CREDIT_COSTS[costKey];
    const creditCost = options.isPreview
      ? (costs.preview ?? 2) * durationMin
      : costs.final * durationMin;

    // Reserve credits before queuing
    await this.creditService.reserveCredits(
      tenantId, userId, creditCost,
      `${options.isPreview ? 'Preview' : 'Final'} video generation`,
      projectId,
    );

    // Create VideoJob record
    const job = await this.prisma.videoJob.create({
      data: {
        tenantId,
        userId,
        projectId,
        type: project.type,
        status: VideoJobStatus.QUEUED,
        priority: options.isPreview ? 3 : 5,
        creditsReserved: creditCost,
        inputData: {
          script: project.script,
          avatarId: project.avatarId,
          voiceId: project.voiceId,
          language: project.language,
          aspectRatio: project.aspectRatio,
          isPreview: options.isPreview,
        },
        queuedAt: new Date(),
      },
    });

    // Update project status
    await this.prisma.videoProject.update({
      where: { id: projectId },
      data: { status: options.isPreview ? 'GENERATING_PREVIEW' : 'GENERATING_FINAL' },
    });

    // Enqueue
    const queue = options.isPreview ? this.previewQueue : this.videoQueue;
    const queueJob = await queue.add(JOB_NAMES.GENERATE_AVATAR_VIDEO, {
      jobId: job.id,
      tenantId,
      userId,
      projectId,
      type: project.type,
      script: project.script,
      avatarId: project.avatarId,
      voiceId: project.voiceId,
      language: project.language,
      aspectRatio: project.aspectRatio,
      creditsReserved: creditCost,
      isPreview: options.isPreview,
    });

    await this.prisma.videoJob.update({ where: { id: job.id }, data: { queueJobId: queueJob.id as string } });

    return {
      jobId: job.id,
      queueJobId: queueJob.id,
      creditsReserved: creditCost,
      estimatedTimeSeconds: durationMin * 60 + 30,
    };
  }

  async getJobStatus(tenantId: string, jobId: string) {
    const job = await this.prisma.videoJob.findFirst({
      where: { id: jobId, tenantId },
      select: {
        id: true, status: true, outputUrl: true, previewUrl: true,
        thumbnailUrl: true, creditsUsed: true, errorMessage: true,
        createdAt: true, completedAt: true,
      },
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async delete(tenantId: string, userId: string, projectId: string) {
    await this.findOne(tenantId, projectId);
    return this.prisma.videoProject.update({
      where: { id: projectId },
      data: { deletedAt: new Date() },
    });
  }
}
