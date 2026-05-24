import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CampaignStatus } from '@prisma/client';

@Injectable()
export class CampaignService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, params: { page?: number; limit?: number; status?: string; search?: string }) {
    const { page = 1, limit = 20, status, search } = params;
    const where: any = { tenantId };
    if (status) where.status = status as CampaignStatus;
    if (search) where.name = { contains: search, mode: 'insensitive' };

    const [campaigns, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { posts: true } },
        },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return { campaigns, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(tenantId: string, id: string) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id, tenantId },
      include: {
        posts: { orderBy: { scheduledFor: 'asc' }, take: 10 },
        _count: { select: { posts: true } },
      },
    });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async create(tenantId: string, data: any) {
    return this.prisma.campaign.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description ?? null,
        goal: data.goal ?? null,
        status: CampaignStatus.DRAFT,
        platforms: data.platforms ?? [],
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        budget: data.budget ?? null,
        audience: data.audience ?? null,
      },
    });
  }

  async update(tenantId: string, id: string, data: any) {
    const campaign = await this.prisma.campaign.findFirst({ where: { id, tenantId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return this.prisma.campaign.update({ where: { id }, data });
  }

  async delete(tenantId: string, id: string) {
    const campaign = await this.prisma.campaign.findFirst({ where: { id, tenantId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    await this.prisma.campaign.delete({ where: { id } });
  }

  async updateStatus(tenantId: string, id: string, status: string) {
    const campaign = await this.prisma.campaign.findFirst({ where: { id, tenantId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return this.prisma.campaign.update({
      where: { id },
      data: { status: status as CampaignStatus },
    });
  }
}
