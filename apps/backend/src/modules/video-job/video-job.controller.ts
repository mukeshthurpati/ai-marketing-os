import {
  Controller, Get, Post, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { VideoJobService } from './video-job.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('video-jobs')
@UseGuards(JwtAuthGuard, TenantGuard)
export class VideoJobController {
  constructor(private videoJobService: VideoJobService) {}

  @Get()
  async list(@Query() query: any, @Req() req: any) {
    const data = await this.videoJobService.listTenant(req.tenantId, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      status: query.status,
    });
    return { success: true, data };
  }

  @Get(':id')
  async getOne(@Param('id') id: string, @Req() req: any) {
    const job = await this.videoJobService.findOne(req.tenantId, id);
    return { success: true, data: job };
  }

  @Get(':id/progress')
  async getProgress(@Param('id') id: string, @Req() req: any) {
    const data = await this.videoJobService.getProgress(req.tenantId, id);
    return { success: true, data };
  }

  @Post(':id/cancel')
  async cancel(@Param('id') id: string, @Req() req: any) {
    const job = await this.videoJobService.cancel(req.tenantId, id);
    return { success: true, data: job };
  }
}
