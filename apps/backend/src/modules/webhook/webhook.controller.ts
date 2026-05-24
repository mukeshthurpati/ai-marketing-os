import { Controller, Post, Body, Headers, RawBodyRequest, Req, HttpCode, Logger } from '@nestjs/common';
import { Request } from 'express';
import { WebhookService } from './webhook.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('webhooks')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private webhookService: WebhookService) {}

  @Public()
  @Post('heygen')
  @HttpCode(200)
  async handleHeyGen(
    @Body() payload: any,
    @Headers('x-heygen-signature') signature: string,
  ) {
    return this.webhookService.handleHeyGenWebhook(payload, signature);
  }

  @Public()
  @Post('razorpay')
  @HttpCode(200)
  async handleRazorpay(
    @Body() payload: any,
    @Headers('x-razorpay-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    const rawBody = req.rawBody?.toString() ?? JSON.stringify(payload);
    return this.webhookService.handleRazorpayWebhook(payload, signature, rawBody);
  }

  @Public()
  @Post('stripe')
  @HttpCode(200)
  async handleStripe(
    @Body() payload: any,
    @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    const rawBody = req.rawBody?.toString() ?? JSON.stringify(payload);
    return this.webhookService.handleStripeWebhook(payload, signature, rawBody);
  }

  @Public()
  @Post('elevenlabs')
  @HttpCode(200)
  async handleElevenLabs(@Body() payload: any) {
    return this.webhookService.handleElevenLabsWebhook(payload);
  }
}
