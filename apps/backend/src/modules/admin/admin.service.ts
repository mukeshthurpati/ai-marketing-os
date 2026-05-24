import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalTenants,
      activeTenants,
      totalUsers,
      totalVideos,
      recentTenants,
    ] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count(),
      this.prisma.videoJob.count({ where: { status: 'COMPLETED' } }),
      this.prisma.tenant.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { members: true, videoProjects: true } },
          creditBalance: { select: { available: true } },
        },
      }),
    ]);

    // MRR calculation (from active subscriptions)
    const activeSubscriptions = await this.prisma.subscription.findMany({
      where: { status: 'ACTIVE' },
      include: { plan: true },
    });
    const mrr = activeSubscriptions.reduce((sum, sub) => {
      const price = Number(sub.plan.priceMonthlyINR ?? 0) * 100;
      return sum + price;
    }, 0);

    return {
      totalTenants,
      activeTenants,
      totalUsers,
      totalVideos,
      mrr,
      recentTenants,
      providerHealth: [
        { name: 'Mock Provider', status: 'HEALTHY', latency: 150 },
        { name: 'HeyGen', status: 'UNCONFIGURED', latency: 0 },
        { name: 'ElevenLabs', status: 'UNCONFIGURED', latency: 0 },
        { name: 'OpenAI', status: 'UNCONFIGURED', latency: 0 },
      ],
      queues: [
        { name: 'video-generation', waiting: 0, active: 0, completed: 0, failed: 0 },
        { name: 'social-publish', waiting: 0, active: 0, completed: 0, failed: 0 },
        { name: 'email', waiting: 0, active: 0, completed: 0, failed: 0 },
      ],
    };
  }

  async getTenants(params: { page?: number; limit?: number; search?: string }) {
    const { page = 1, limit = 20, search } = params;
    const skip = (page - 1) * limit;

    const where: any = search
      ? { OR: [{ name: { contains: search, mode: 'insensitive' } }, { slug: { contains: search } }] }
      : {};

    const [tenants, total] = await Promise.all([
      this.prisma.tenant.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { members: true, videoProjects: true } },
          creditBalance: { select: { available: true, total: true } },
        },
      }),
      this.prisma.tenant.count({ where }),
    ]);

    return { tenants, total, page, limit };
  }

  async getUsers(params: { page?: number; limit?: number; search?: string }) {
    const { page = 1, limit = 20, search } = params;
    const skip = (page - 1) * limit;

    const where: any = search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' } },
            { profile: { firstName: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          profile: true,
          tenantMemberships: { include: { tenant: { select: { name: true } } } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total, page, limit };
  }

  async getLogs(params: { limit?: number; level?: string }) {
    const { limit = 50, level } = params;
    const logs = await this.prisma.activityLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      where: level ? { action: { contains: level } } : undefined,
    });
    return { logs: Array.isArray(logs) ? logs : [] };
  }

  async getJobs(params: { limit?: number; status?: string }) {
    const { limit = 50, status } = params;
    return this.prisma.videoJob.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      where: status ? { status: status as any } : undefined,
      include: {
        project: { select: { id: true, title: true } },
        tenant: { select: { name: true } },
      },
    });
  }

  async addCreditsToTenant(tenantId: string, amount: number, reason: string, adminId: string) {
    const balance = await this.prisma.creditBalance.findUnique({ where: { tenantId } });
    if (!balance) throw new Error('Tenant credit balance not found');

    await this.prisma.$transaction([
      this.prisma.creditBalance.update({
        where: { tenantId },
        data: {
          total: { increment: amount },
          available: { increment: amount },
        },
      }),
      this.prisma.creditTransaction.create({
        data: {
          tenantId,
          type: 'ADMIN_ADJUSTMENT',
          amount,
          balanceAfter: balance.available + amount,
          description: reason || 'Admin credit grant',
          metadata: { adminId },
        },
      }),
      this.prisma.adminLog.create({
        data: {
          adminId,
          action: 'ADD_CREDITS',
          targetType: 'TENANT',
          targetId: tenantId,
          details: { amount, reason },
        },
      }),
    ]);

    return { message: `Added ${amount} credits to tenant ${tenantId}` };
  }
}
