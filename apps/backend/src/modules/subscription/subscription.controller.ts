import { Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard, TenantGuard)
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  @Get('current')
  async getCurrent(@Req() req: any) {
    const sub = await this.subscriptionService.getCurrentSubscription(req.tenantId);
    return { success: true, data: sub };
  }

  @Get('history')
  async getHistory(@Req() req: any) {
    const history = await this.subscriptionService.getSubscriptionHistory(req.tenantId);
    return { success: true, data: history };
  }

  @Post('cancel')
  async cancel(@Req() req: any) {
    const result = await this.subscriptionService.cancelSubscription(req.tenantId);
    return { success: true, data: result };
  }
}
