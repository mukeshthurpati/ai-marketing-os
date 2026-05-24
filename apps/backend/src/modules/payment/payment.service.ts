import {
  Injectable,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { PlanService } from '../plan/plan.service';
import { SubscriptionService } from '../subscription/subscription.service';
import * as crypto from 'crypto';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);
  private razorpay: any;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private planService: PlanService,
    private subscriptionService: SubscriptionService,
  ) {
    const keyId = this.configService.get<string>('payments.razorpay.keyId');
    const keySecret = this.configService.get<string>('payments.razorpay.keySecret');

    if (keyId && keySecret && keyId.startsWith('rzp_')) {
      try {
        const Razorpay = require('razorpay');
        this.razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      } catch {
        this.logger.warn('razorpay package not installed — payments disabled');
      }
    } else {
      this.logger.warn('Razorpay not configured — payments in mock mode');
    }
  }

  async createOrder(
    tenantId: string,
    _userId: string,
    planId: string,
    billingCycle: 'monthly' | 'yearly' = 'monthly',
  ) {
    const plan = await this.planService.findById(planId);

    const amountPaise = billingCycle === 'yearly'
      ? Number(plan.priceYearlyINR ?? 0) * 100
      : Number(plan.priceMonthlyINR ?? 0) * 100;

    if (amountPaise === 0) {
      throw new BadRequestException('Free plans do not require payment');
    }

    let gatewayOrderId = `mock_order_${Date.now()}`;
    if (this.razorpay) {
      const rzpOrder = await this.razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        notes: { tenantId, planId, billingCycle },
      });
      gatewayOrderId = rzpOrder.id;
    }

    const payment = await this.prisma.payment.create({
      data: {
        tenantId,
        gateway: 'RAZORPAY',
        status: 'PENDING',
        amount: amountPaise,
        currency: 'INR',
        gatewayOrderId,
        metadata: { billingCycle, planId },
      },
    });

    return {
      id: payment.id,
      gatewayOrderId,
      amount: amountPaise,
      currency: 'INR',
      planName: plan.name,
      billingCycle,
    };
  }

  async verifyPayment(
    tenantId: string,
    orderId: string,
    gatewayOrderId: string,
    gatewayPaymentId: string,
    gatewaySignature: string,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: orderId },
    });

    if (!payment || payment.tenantId !== tenantId) {
      throw new BadRequestException('Payment not found');
    }
    if (payment.status === 'COMPLETED') {
      throw new BadRequestException('Payment already processed');
    }

    // Verify Razorpay signature
    const keySecret = this.configService.get<string>('payments.razorpay.keySecret');
    if (keySecret && this.razorpay) {
      const body = `${gatewayOrderId}|${gatewayPaymentId}`;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body)
        .digest('hex');
      if (expectedSignature !== gatewaySignature) {
        await this.prisma.payment.update({ where: { id: orderId }, data: { status: 'FAILED' } });
        throw new BadRequestException('Invalid payment signature');
      }
    }

    await this.prisma.payment.update({
      where: { id: orderId },
      data: {
        status: 'COMPLETED',
        gatewayPaymentId,
        metadata: { ...(payment.metadata as any), gatewaySignature },
      },
    });

    const planId = (payment.metadata as any)?.planId;
    const billingCycle = (payment.metadata as any)?.billingCycle ?? 'monthly';

    if (planId) {
      await this.subscriptionService.activateSubscription(tenantId, planId, gatewayPaymentId, billingCycle);
    }

    await this.prisma.invoice.create({
      data: {
        tenantId,
        paymentId: payment.id,
        invoiceNumber: `INV-${Date.now()}`,
        amount: payment.amount,
        currency: payment.currency,
        issuedAt: new Date(),
        paidAt: new Date(),
      },
    });

    this.logger.log(`Payment verified for tenant ${tenantId}: ${gatewayPaymentId}`);
    return { message: 'Payment verified. Subscription activated!' };
  }

  async getPaymentHistory(tenantId: string) {
    return this.prisma.payment.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async getInvoices(tenantId: string) {
    return this.prisma.invoice.findMany({
      where: { tenantId },
      orderBy: { issuedAt: 'desc' },
      take: 20,
    });
  }
}
