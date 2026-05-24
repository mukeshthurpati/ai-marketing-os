import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getOverview(tenantId: string, period: '7d' | '30d' | '90d' = '30d') {
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [totalVideos, totalProjects, creditsUsed] = await Promise.all([
      this.prisma.videoJob.count({
        where: { project: { tenantId }, status: 'COMPLETED', createdAt: { gte: since } },
      }),
      this.prisma.videoProject.count({
        where: { tenantId, createdAt: { gte: since } },
      }),
      this.prisma.creditTransaction.aggregate({
        where: {
          tenantId,
          type: { in: ['DEDUCTION', 'RESERVATION'] },
          createdAt: { gte: since },
        },
        _sum: { amount: true },
      }),
    ]);

    // By type breakdown
    const byTypeRaw = await this.prisma.videoProject.groupBy({
      by: ['type'],
      where: { tenantId, createdAt: { gte: since } },
      _count: { type: true },
    });
    const total = byTypeRaw.reduce((s, r) => s + r._count.type, 0);
    const byType = byTypeRaw.map((r) => ({
      type: r.type,
      count: r._count.type,
      percent: total > 0 ? Math.round((r._count.type / total) * 100) : 0,
    }));

    // By language breakdown
    const byLangRaw = await this.prisma.videoProject.groupBy({
      by: ['language'],
      where: { tenantId, createdAt: { gte: since } },
      _count: { language: true },
    });
    const totalLang = byLangRaw.reduce((s, r) => s + r._count.language, 0);
    const byLanguage = byLangRaw.map((r) => ({
      language: r.language,
      count: r._count.language,
      percent: totalLang > 0 ? Math.round((r._count.language / totalLang) * 100) : 0,
    }));

    return {
      totalVideos,
      totalProjects,
      creditsUsed: Math.abs(creditsUsed._sum.amount ?? 0),
      activeUsers: 1,
      byType,
      byLanguage,
      videosTimeline: [],
      creditsTimeline: [],
    };
  }

  async getVideoAnalytics(tenantId: string, period: string) {
    const jobs = await this.prisma.videoJob.findMany({
      where: {
        project: { tenantId },
        status: 'COMPLETED',
      },
      select: {
        id: true,
        type: true,
        creditsUsed: true,
        createdAt: true,
        completedAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return { jobs };
  }

  async getSocialAnalytics(tenantId: string, period: string) {
    const posts = await this.prisma.socialPost.findMany({
      where: { tenantId, status: 'PUBLISHED' },
      select: {
        id: true,
        platform: true,
        publishedAt: true,
      },
      orderBy: { publishedAt: 'desc' },
      take: 100,
    });

    return { posts };
  }
}
