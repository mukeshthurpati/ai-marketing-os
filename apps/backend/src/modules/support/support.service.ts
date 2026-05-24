import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TicketStatus, TicketPriority } from '@prisma/client';

@Injectable()
export class SupportService {
  constructor(private prisma: PrismaService) {}

  // ─── Tickets ──────────────────────────────────────────────────────────────

  async listTickets(tenantId: string, params: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = params;
    const where: any = { tenantId };
    if (status) where.status = status as TicketStatus;

    const [tickets, total] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
        },
      }),
      this.prisma.supportTicket.count({ where }),
    ]);

    return { tickets, total, page, totalPages: Math.ceil(total / limit) };
  }

  async createTicket(tenantId: string, userId: string, data: {
    subject: string;
    description: string;
    priority?: string;
    category?: string;
  }) {
    return this.prisma.supportTicket.create({
      data: {
        tenantId,
        userId,
        subject: data.subject,
        description: data.description,
        priority: (data.priority as TicketPriority) ?? TicketPriority.MEDIUM,
        category: data.category ?? null,
        status: TicketStatus.OPEN,
      },
    });
  }

  async getTicket(tenantId: string, id: string) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id, tenantId },
      include: {
        user: { select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } } },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async updateTicketStatus(tenantId: string, id: string, status: string) {
    const ticket = await this.prisma.supportTicket.findFirst({ where: { id, tenantId } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: status as TicketStatus,
        resolvedAt: status === 'RESOLVED' ? new Date() : null,
      },
    });
  }

  // ─── FAQ ──────────────────────────────────────────────────────────────────

  async getFAQCategories() {
    return this.prisma.fAQCategory.findMany({
      include: {
        faqs: {
          where: { isPublished: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async searchFAQ(query: string) {
    return this.prisma.fAQ.findMany({
      where: {
        isPublished: true,
        OR: [
          { question: { contains: query, mode: 'insensitive' } },
          { answer: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: { category: { select: { id: true, name: true } } },
      take: 20,
    });
  }
}
