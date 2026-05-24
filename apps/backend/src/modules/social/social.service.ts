import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PostStatus, SocialPlatform } from '@prisma/client';

@Injectable()
export class SocialService {
  constructor(private prisma: PrismaService) {}

  async listPosts(tenantId: string, params: { page?: number; limit?: number; status?: string; platform?: string; search?: string }) {
    const { page = 1, limit = 20, status, platform, search } = params;
    const skip = (page - 1) * limit;
    const where: any = { tenantId };
    if (status) where.status = status as PostStatus;
    if (platform) where.platform = platform as SocialPlatform;
    if (search) where.content = { contains: search, mode: 'insensitive' };
    const [posts, total] = await Promise.all([
      this.prisma.socialPost.findMany({
        where, skip, take: limit,
        orderBy: [{ scheduledFor: 'desc' }, { createdAt: 'desc' }],
        include: {
          connectedAccount: { select: { id: true, provider: true, accountName: true } },
          _count: { select: { approvals: true, comments: true } },
        },
      }),
      this.prisma.socialPost.count({ where }),
    ]);
    return { posts, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getPost(tenantId: string, id: string) {
    const post = await this.prisma.socialPost.findFirst({
      where: { id, tenantId },
      include: {
        connectedAccount: true,
        approvals: {
          include: { reviewer: { select: { id: true, profile: { select: { firstName: true, lastName: true } } } } },
        },
        analytics: { orderBy: { date: 'desc' }, take: 1 },
      },
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async createPost(tenantId: string, userId: string, data: { content: string; platform: string; mediaUrls?: string[]; hashtags?: string[]; scheduledFor?: string; connectedAccountId?: string; campaignId?: string; approvalRequired?: boolean }) {
    if (data.connectedAccountId) {
      const account = await this.prisma.connectedAccount.findFirst({ where: { id: data.connectedAccountId, tenantId } });
      if (!account) throw new NotFoundException('Connected account not found');
    }
    const status = data.scheduledFor ? PostStatus.SCHEDULED : PostStatus.DRAFT;
    return this.prisma.socialPost.create({
      data: {
        tenantId, userId,
        content: data.content,
        platform: data.platform as SocialPlatform,
        mediaUrls: data.mediaUrls ?? [],
        hashtags: data.hashtags ?? [],
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
        connectedAccountId: data.connectedAccountId ?? null,
        campaignId: data.campaignId ?? null,
        approvalRequired: data.approvalRequired ?? false,
        status,
      },
    });
  }

  async updatePost(tenantId: string, id: string, data: any) {
    const post = await this.prisma.socialPost.findFirst({ where: { id, tenantId } });
    if (!post) throw new NotFoundException('Post not found');
    if (post.status === PostStatus.PUBLISHED) throw new BadRequestException('Cannot edit a published post');
    return this.prisma.socialPost.update({ where: { id }, data });
  }

  async deletePost(tenantId: string, id: string) {
    const post = await this.prisma.socialPost.findFirst({ where: { id, tenantId } });
    if (!post) throw new NotFoundException('Post not found');
    await this.prisma.socialPost.delete({ where: { id } });
  }

  async publishNow(tenantId: string, id: string) {
    const post = await this.prisma.socialPost.findFirst({ where: { id, tenantId } });
    if (!post) throw new NotFoundException('Post not found');
    if (!post.connectedAccountId) throw new BadRequestException('No connected account linked to this post');
    return this.prisma.socialPost.update({
      where: { id },
      data: { status: PostStatus.PUBLISHED, publishedAt: new Date(), platformPostUrl: `https://mock-platform.com/posts/${id}` },
    });
  }

  async duplicatePost(tenantId: string, userId: string, id: string) {
    const post = await this.prisma.socialPost.findFirst({ where: { id, tenantId } });
    if (!post) throw new NotFoundException('Post not found');
    return this.prisma.socialPost.create({
      data: { tenantId, userId, content: post.content, platform: post.platform, mediaUrls: post.mediaUrls, hashtags: post.hashtags, status: PostStatus.DRAFT, approvalRequired: post.approvalRequired },
    });
  }

  async getCalendar(tenantId: string, startDate: string, endDate: string) {
    const posts = await this.prisma.socialPost.findMany({
      where: {
        tenantId,
        scheduledFor: { gte: new Date(startDate), lte: new Date(endDate) },
        status: { in: [PostStatus.SCHEDULED, PostStatus.PUBLISHED, PostStatus.FAILED] },
      },
      orderBy: { scheduledFor: 'asc' },
      include: { connectedAccount: { select: { id: true, provider: true, accountName: true } } },
    });
    const byDate: Record<string, typeof posts> = {};
    for (const post of posts) {
      const dateKey = post.scheduledFor!.toISOString().split('T')[0];
      if (!byDate[dateKey]) byDate[dateKey] = [];
      byDate[dateKey].push(post);
    }
    const platformStats: Record<string, number> = {};
    for (const post of posts) { platformStats[post.platform] = (platformStats[post.platform] ?? 0) + 1; }
    return { posts, byDate, platformStats };
  }

  async approvePost(tenantId: string, postId: string, reviewerId: string, approved: boolean, comment?: string) {
    const post = await this.prisma.socialPost.findFirst({ where: { id: postId, tenantId } });
    if (!post) throw new NotFoundException('Post not found');
    const status = approved ? 'APPROVED' : 'REJECTED';
    const existing = await this.prisma.postApproval.findFirst({ where: { postId, reviewerId } });
    if (existing) {
      await this.prisma.postApproval.update({ where: { id: existing.id }, data: { status, comment: comment ?? null } });
    } else {
      await this.prisma.postApproval.create({ data: { postId, reviewerId, status, comment: comment ?? null } });
    }
    if (approved) {
      await this.prisma.socialPost.update({ where: { id: postId }, data: { status: PostStatus.SCHEDULED } });
    }
    return { success: true };
  }

  async getConnectedAccounts(tenantId: string) {
    return this.prisma.connectedAccount.findMany({
      where: { tenantId, isActive: true },
      select: { id: true, provider: true, accountName: true, isActive: true, createdAt: true },
    });
  }

  async getPlatformStats(tenantId: string) {
    const stats = await this.prisma.socialPost.groupBy({
      by: ['platform', 'status'],
      where: { tenantId },
      _count: { id: true },
    });
    const result: Record<string, Record<string, number>> = {};
    for (const s of stats) {
      if (!result[s.platform]) result[s.platform] = {};
      result[s.platform][s.status] = s._count.id;
    }
    return result;
  }
}
