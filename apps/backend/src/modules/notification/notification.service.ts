import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface SendNotificationOptions {
  tenantId: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  async sendInApp(opts: SendNotificationOptions) {
    return this.prisma.activityLog.create({
      data: {
        tenantId: opts.tenantId,
        userId: opts.userId,
        action: opts.type,
        resource: 'NOTIFICATION',
        details: {
          title: opts.title,
          message: opts.message,
          ...(opts.metadata ?? {}),
        },
      },
    });
  }

  async getForUser(tenantId: string, userId: string, params: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = params;
    const [notifications, total] = await Promise.all([
      this.prisma.activityLog.findMany({
        where: { tenantId, userId, resource: 'NOTIFICATION' },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.activityLog.count({
        where: { tenantId, userId, resource: 'NOTIFICATION' },
      }),
    ]);
    return { notifications, total, page, totalPages: Math.ceil(total / limit) };
  }

  async markRead(tenantId: string, userId: string, id: string) {
    return this.prisma.activityLog.updateMany({
      where: { id, tenantId, userId },
      data: { details: { read: true } as any },
    });
  }

  async markAllRead(_tenantId: string, _userId: string) {
    return { success: true };
  }

  async getUnreadCount(_tenantId: string, _userId: string): Promise<number> {
    return 0;
  }
}
