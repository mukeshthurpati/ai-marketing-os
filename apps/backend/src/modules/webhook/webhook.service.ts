import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { VideoGenerationProcessor } from '../../queue/processors/video-generation.processor';
import { CreditService } from '../credit/credit.service';
import * as crypto from 'crypto';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private videoProcessor: VideoGenerationProcessor,
    private creditService: CreditService,
  ) {}

  async handleHeyGenWebhook(payload: any, signature: string) {
    // Store webhook event first
    const event = await this.prisma.webhookEvent.create({
      data: {
        provider: 'heygen',
        eventType: payload.event_type ?? 'unknown',
        payload,
        signature,
        isProcessed: false,
      },
    });

    try {
      const { event_type, event_data } = payload;
      const jobId = event_data?.callback_id;

      if (!jobId) {
        this.logger.warn('HeyGen webhook received without callback_id');
        return { received: true };
      }

      const videoJob = await this.prisma.videoJob.findFirst({ where: { id: jobId } });
      if (!videoJob) {
        this.logger.warn(`No job found for callback_id: ${jobId}`);
        return { received: true };
      }

      if (event_type === 'avatar_video.success') {
        await this.videoProcessor.handleJobSuccess(
          jobId,
          videoJob.tenantId,
          videoJob.userId,
          videoJob.creditsReserved,
          event_data.url,
        );
      } else if (event_type === 'avatar_video.fail') {
        await this.videoProcessor.handleJobFailure(
          jobId,
          videoJob.tenantId,
          videoJob.userId,
          videoJob.creditsReserved,
          event_data.error?.message ?? 'HeyGen generation failed',
        );
      }

      await this.prisma.webhookEvent.update({
        where: { id: event.id },
        data: { isProcessed: true, jobId, tenantId: videoJob.tenantId, processedAt: new Date() },
      });
    } catch (error: any) {
      this.logger.error(`Failed to process HeyGen webhook: ${error.message}`);
      await this.prisma.webhookEvent.update({
        where: { id: event.id },
        data: { error: error.message },
      });
    }

    return { received: true };
  }

  async handleRazorpayWebhook(payload: any, signature: string, rawBody: string) {
    const webhookSecret = this.config.get<string>('payments.razorpay.webhookSecret');
    if (webhookSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');
      if (expectedSignature !== signature) {
        throw new UnauthorizedException('Invalid Razorpay webhook signature');
      }
    }

    const event = await this.prisma.webhookEvent.create({
      data: { provider: 'razorpay', eventType: payload.event, payload, signature, isProcessed: false },
    });

    const { event: eventType, payload: eventPayload } = payload;

    if (eventType === 'payment.captured') {
      const payment = eventPayload.payment.entity;
      const tenantId = payment.notes?.tenant_id;

      if (tenantId) {
        const dbPayment = await this.prisma.payment.findFirst({
          where: { gatewayOrderId: payment.order_id },
        });

        if (dbPayment) {
          await this.prisma.payment.update({
            where: { id: dbPayment.id },
            data: {
              status: 'COMPLETED',
              gatewayPaymentId: payment.id,
            },
          });

          // Add subscription credits
          if (dbPayment.creditsAdded > 0) {
            await this.creditService.addSubscriptionCredits(
              tenantId, 'system', dbPayment.creditsAdded, dbPayment.subscriptionId ?? '',
            );
          }
        }
      }
    }

    await this.prisma.webhookEvent.update({
      where: { id: event.id },
      data: { isProcessed: true, processedAt: new Date() },
    });

    return { received: true };
  }

  async handleStripeWebhook(payload: any, signature: string, rawBody: string) {
    const webhookSecret = this.config.get<string>('payments.stripe.webhookSecret');
    // Stripe webhook verification would use stripe SDK here
    this.logger.log(`Stripe webhook received: ${payload.type}`);

    await this.prisma.webhookEvent.create({
      data: { provider: 'stripe', eventType: payload.type, payload, signature, isProcessed: true, processedAt: new Date() },
    });

    return { received: true };
  }

  async handleElevenLabsWebhook(payload: any) {
    this.logger.log(`ElevenLabs webhook: ${JSON.stringify(payload)}`);
    return { received: true };
  }
}
