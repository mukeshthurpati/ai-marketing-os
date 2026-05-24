import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CRMService {
  constructor(private prisma: PrismaService) {}

  async getLeads(tenantId: string, page = 1, limit = 20) {
    const [leads, total] = await Promise.all([
      this.prisma.cRMLead.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.cRMLead.count({ where: { tenantId } }),
    ]);
    return { leads, total, page, limit };
  }

  async createLead(tenantId: string, data: any) {
    return this.prisma.cRMLead.create({ data: { tenantId, ...data } });
  }

  async getUnifiedInbox(tenantId: string, page = 1, limit = 20) {
    const [messages, total] = await Promise.all([
      this.prisma.unifiedInbox.findMany({
        where: { tenantId },
        orderBy: { receivedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.unifiedInbox.count({ where: { tenantId } }),
    ]);
    return { messages, total, page, limit };
  }
}
