import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreditTransactionType } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface CreditCostEstimate {
  operation: string;
  credits: number;
  description: string;
}

// Credit costs table — single source of truth
export const CREDIT_COSTS: Record<string, { preview?: number; final: number; description: string }> = {
  AVATAR_VIDEO_PER_MINUTE: { preview: 2, final: 10, description: 'Avatar video per minute' },
  REEL: { preview: 3, final: 15, description: 'Short-form reel' },
  VOICEOVER_PER_MINUTE: { preview: 1, final: 5, description: 'AI voiceover per minute' },
  DUBBING_PER_MINUTE: { preview: 2, final: 8, description: 'Video dubbing per minute' },
  LIP_SYNC_PER_MINUTE: { preview: 3, final: 12, description: 'Lip sync per minute' },
  TRANSCRIPTION_PER_MINUTE: { preview: 1, final: 2, description: 'Transcription per minute' },
  CAPTION_GENERATION: { final: 2, description: 'Auto captions' },
  THUMBNAIL: { preview: 1, final: 3, description: 'AI thumbnail generation' },
  SCRIPT_GENERATION: { final: 1, description: 'AI script / hook / title' },
  IMAGE_GENERATION: { final: 2, description: 'AI image generation' },
  SOCIAL_CAPTION: { final: 1, description: 'AI social caption' },
  CONTENT_PLAN: { final: 5, description: 'AI 7-day content plan' },
  EXPORT_HD: { final: 2, description: '1080p export' },
  EXPORT_4K: { final: 5, description: '4K export' },
};

@Injectable()
export class CreditService {
  private readonly logger = new Logger(CreditService.name);

  constructor(
    private prisma: PrismaService,
    private events: EventEmitter2,
  ) {}

  async getBalance(tenantId: string) {
    const balance = await this.prisma.creditBalance.findUnique({ where: { tenantId } });
    if (!balance) throw new NotFoundException('Credit balance not found for this workspace');
    return balance;
  }

  async checkSufficientCredits(tenantId: string, requiredCredits: number): Promise<boolean> {
    const balance = await this.getBalance(tenantId);
    return balance.available >= requiredCredits;
  }

  async estimateCost(operation: string, durationMinutes?: number): Promise<CreditCostEstimate> {
    const cost = CREDIT_COSTS[operation];
    if (!cost) throw new BadRequestException(`Unknown operation: ${operation}`);
    const multiplier = durationMinutes ?? 1;
    return {
      operation,
      credits: cost.final * multiplier,
      description: cost.description,
    };
  }

  // Reserve credits atomically before job starts — fail fast if insufficient
  async reserveCredits(
    tenantId: string,
    userId: string,
    amount: number,
    description: string,
    jobId?: string,
  ): Promise<CreditTransaction> {
    return this.prisma.$transaction(async (tx) => {
      const balance = await tx.creditBalance.findUnique({
        where: { tenantId },
        select: { id: true, available: true, reserved: true, total: true },
      });

      if (!balance) throw new NotFoundException('Credit balance not found');
      if (balance.available < amount) {
        throw new BadRequestException(
          `Insufficient credits. Required: ${amount}, Available: ${balance.available}. Please upgrade your plan.`,
        );
      }

      // Reserve atomically
      await tx.creditBalance.update({
        where: { tenantId },
        data: {
          reserved: { increment: amount },
          available: { decrement: amount },
        },
      });

      const transaction = await tx.creditTransaction.create({
        data: {
          tenantId,
          userId,
          type: CreditTransactionType.RESERVATION,
          amount: -amount,
          balanceAfter: balance.available - amount,
          description,
          jobId,
          metadata: { reservedAmount: amount },
        },
      });

      return transaction;
    });
  }

  // Permanently deduct credits after successful generation
  async deductCredits(
    tenantId: string,
    userId: string,
    amount: number,
    description: string,
    jobId?: string,
    reservationTransactionId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const balance = await tx.creditBalance.findUnique({ where: { tenantId } });
      if (!balance) throw new NotFoundException('Balance not found');

      // Release reservation and permanently deduct
      await tx.creditBalance.update({
        where: { tenantId },
        data: {
          reserved: { decrement: amount },
          total: { decrement: amount },
          lifetimeUsed: { increment: amount },
        },
      });

      const transaction = await tx.creditTransaction.create({
        data: {
          tenantId,
          userId,
          type: CreditTransactionType.DEDUCTION,
          amount: -amount,
          balanceAfter: balance.total - amount,
          description,
          jobId,
          metadata: { reservationTransactionId },
        },
      });

      // Alert if balance is low (< 20 credits)
      const newBalance = await tx.creditBalance.findUnique({ where: { tenantId } });
      if (newBalance && newBalance.available <= 20) {
        this.events.emit('credits.low', { tenantId, available: newBalance.available });
      }

      return transaction;
    });
  }

  // Refund credits on generation failure — auto-restores reserved amount
  async refundCredits(
    tenantId: string,
    userId: string,
    amount: number,
    description: string,
    jobId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const balance = await tx.creditBalance.findUnique({ where: { tenantId } });
      if (!balance) throw new NotFoundException('Balance not found');

      await tx.creditBalance.update({
        where: { tenantId },
        data: {
          reserved: { decrement: amount },
          available: { increment: amount },
        },
      });

      const transaction = await tx.creditTransaction.create({
        data: {
          tenantId,
          userId,
          type: CreditTransactionType.REFUND,
          amount,
          balanceAfter: balance.available + amount,
          description: `Refund: ${description}`,
          jobId,
        },
      });

      this.logger.log(`Credits refunded: ${amount} to tenant ${tenantId} for job ${jobId}`);
      this.events.emit('credits.refunded', { tenantId, amount, jobId });

      return transaction;
    });
  }

  // Admin-only: manually add credits to a tenant
  async addCreditsAdmin(
    tenantId: string,
    adminId: string,
    amount: number,
    description: string,
  ) {
    const balance = await this.prisma.creditBalance.findUnique({ where: { tenantId } });
    if (!balance) throw new NotFoundException('Tenant credit balance not found');

    return this.prisma.$transaction(async (tx) => {
      await tx.creditBalance.update({
        where: { tenantId },
        data: {
          total: { increment: amount },
          available: { increment: amount },
        },
      });

      const transaction = await tx.creditTransaction.create({
        data: {
          tenantId,
          userId: adminId,
          type: CreditTransactionType.ADMIN_ADJUSTMENT,
          amount,
          balanceAfter: balance.available + amount,
          description,
          metadata: { adminId },
        },
      });

      await tx.adminLog.create({
        data: {
          adminId,
          action: 'add_credits',
          targetType: 'tenant',
          targetId: tenantId,
          details: { amount, description, newBalance: balance.available + amount },
        },
      });

      return transaction;
    });
  }

  // Add subscription credits (called on payment success)
  async addSubscriptionCredits(tenantId: string, userId: string, amount: number, subscriptionId: string) {
    return this.prisma.$transaction(async (tx) => {
      const balance = await tx.creditBalance.findUnique({ where: { tenantId } });

      if (balance) {
        await tx.creditBalance.update({
          where: { tenantId },
          data: { total: { increment: amount }, available: { increment: amount } },
        });
      } else {
        await tx.creditBalance.create({
          data: { tenantId, total: amount, reserved: 0, available: amount, lifetimeUsed: 0 },
        });
      }

      await tx.creditTransaction.create({
        data: {
          tenantId,
          userId,
          type: CreditTransactionType.SUBSCRIPTION_RENEWAL,
          amount,
          balanceAfter: (balance?.available ?? 0) + amount,
          description: 'Monthly subscription credits',
          metadata: { subscriptionId },
        },
      });
    });
  }

  async getTransactionHistory(tenantId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [transactions, total] = await Promise.all([
      this.prisma.creditTransaction.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { user: { select: { email: true, profile: { select: { firstName: true } } } } },
      }),
      this.prisma.creditTransaction.count({ where: { tenantId } }),
    ]);
    return { transactions, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}

type CreditTransaction = Awaited<ReturnType<typeof PrismaService.prototype.creditTransaction.create>>;
