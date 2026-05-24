import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard, TenantGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('overview')
  async getOverview(@Query('period') period = '30d', @Req() req: any) {
    const data = await this.analyticsService.getOverview(req.tenantId, period as any);
    return { success: true, data };
  }

  @Get('videos')
  async getVideos(@Query('period') period = '30d', @Req() req: any) {
    const data = await this.analyticsService.getVideoAnalytics(req.tenantId, period);
    return { success: true, data };
  }

  @Get('social')
  async getSocial(@Query('period') period = '30d', @Req() req: any) {
    const data = await this.analyticsService.getSocialAnalytics(req.tenantId, period);
    return { success: true, data };
  }
}
