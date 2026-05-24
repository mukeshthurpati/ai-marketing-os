import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { VideoJobStatus } from '@prisma/client';

@Injectable()
export class VideoJobService {
  constructor(private prisma: PrismaService) {}

  async findByProject(tenantId: string, projectId: string) {
    return this.prisma.videoJob.findMany({
      where: { projectId, tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const job = await this.prisma.videoJob.findFirst({ where: { id, tenantId } });
    if (!job) throw new NotFoundException('Video job not found');
    return job;
  }

  async listTenant(
    tenantId: string,
    params: { page?: number; limit?: number; status?: string },
  ) {
    const { page = 1, limit = 20, status } = params;
    const where: any = { tenantId };
    if (status) where.status = status as VideoJobStatus;

    const [jobs, total] = await Promise.all([
      this.prisma.videoJob.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          project: { select: { id: true, title: true } },
        },
      }),
      this.prisma.videoJob.count({ where }),
    ]);

    return { jobs, total, page, totalPages: Math.ceil(total / limit) };
  }

  async cancel(tenantId: string, id: string) {
    const job = await this.prisma.videoJob.findFirst({ where: { id, tenantId } });
    if (!job) throw new NotFoundException('Video job not found');
    if (!['QUEUED', 'PROCESSING'].includes(job.status)) {
      throw new Error('Cannot cancel a job that is not queued or processing');
    }

    return this.prisma.videoJob.update({
      where: { id },
      data: { status: VideoJobStatus.CANCELLED },
    });
  }

  async getProgress(tenantId: string, id: string) {
    const job = await this.findOne(tenantId, id);
    return {
      id: job.id,
      status: job.status,
      progress: job.status === 'COMPLETED' ? 100
        : job.status === 'PROCESSING' ? 50
        : job.status === 'QUEUED' ? 10
        : 0,
      outputUrl: job.outputUrl,
      previewUrl: job.previewUrl,
      thumbnailUrl: job.thumbnailUrl,
      errorMessage: job.errorMessage,
      updatedAt: job.updatedAt,
    };
  }
}
