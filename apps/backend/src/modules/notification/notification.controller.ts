import {
  Controller, Get, Post, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard, TenantGuard)
export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  @Get()
  async list(@Query() query: any, @Req() req: any) {
    const data = await this.notificationService.getForUser(req.tenantId, req.user.id, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
    });
    return { success: true, data };
  }

  @Get('unread-count')
  async unreadCount(@Req() req: any) {
    const count = await this.notificationService.getUnreadCount(req.tenantId, req.user.id);
    return { success: true, data: { count } };
  }

  @Post(':id/read')
  async markRead(@Param('id') id: string, @Req() req: any) {
    await this.notificationService.markRead(req.tenantId, req.user.id, id);
    return { success: true };
  }

  @Post('read-all')
  async markAllRead(@Req() req: any) {
    await this.notificationService.markAllRead(req.tenantId, req.user.id);
    return { success: true };
  }
}
