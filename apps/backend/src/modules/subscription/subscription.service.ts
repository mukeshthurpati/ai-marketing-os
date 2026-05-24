import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PlanService } from '../plan/plan.service';
import { CreditService } from '../credit/credit.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class SubscriptionService {
  constructor(
    private prisma: PrismaService,
    private planService: PlanService,
    private creditService: CreditService,
    private events: EventEmitter2,
  ) {}

  async getCurrentSubscription(tenantId: string) {
    return this.prisma.subscription.findFirst({
      where: {
        tenantId,
        status: { in: ['ACTIVE', 'TRIALING'] },
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSubscriptionHistory(tenantId: string) {
    return this.prisma.subscription.findMany({
      where: { tenantId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async activateSubscription(
    tenantId: string,
    planId: string,
    _paymentId: string,
    _billingCycle: 'monthly' | 'yearly' = 'monthly',
  ) {
    const plan = await this.planService.findById(planId);

    // Cancel existing active subscriptions
    await this.prisma.subscription.updateMany({
      where: { tenantId, status: 'ACTIVE' },
      data: { status: 'CANCELLED' },
    });

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const subscription = await this.prisma.subscription.create({
      data: {
        tenantId,
        planId,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
    });

    // Update tenant plan
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { plan: plan.tier },
    });

    // Add monthly credits
    const balance = await this.prisma.creditBalance.findUnique({ where: { tenantId } });
    if (balance) {
      await this.prisma.creditBalance.update({
        where: { tenantId },
        data: {
          total: { increment: plan.monthlyCredits },
          available: { increment: plan.monthlyCredits },
        },
      });

      await this.prisma.creditTransaction.create({
        data: {
          tenantId,
          type: 'SUBSCRIPTION_RENEWAL',
          amount: plan.monthlyCredits,
          balanceAfter: balance.available + plan.monthlyCredits,
          description: `${plan.name} plan credits`,
          metadata: { planId },
        },
      });
    }

    this.events.emit('subscription.activated', { tenantId, planId, subscription });
    return subscription;
  }

  async cancelSubscription(tenantId: string) {
    const sub = await this.getCurrentSubscription(tenantId);
    if (!sub) throw new NotFoundException('No active subscription');

    await this.prisma.subscription.update({
      where: { id: sub.id },
      data: {
        status: 'CANCELLED',
        cancelAtPeriodEnd: true,
      },
    });

    this.events.emit('subscription.cancelled', { tenantId });
    return { message: 'Subscription cancelled. Access continues until period end.' };
  }
}
