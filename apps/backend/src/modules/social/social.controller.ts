import {
  Controller, Get, Post, Put, Delete, Body,
  Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { SocialService } from './social.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('social')
@UseGuards(JwtAuthGuard, TenantGuard)
export class SocialController {
  constructor(private socialService: SocialService) {}

  // ─── Connected Accounts ───────────────────────────────────────────────────

  @Get('accounts')
  async getAccounts(@Req() req: any) {
    const accounts = await this.socialService.getConnectedAccounts(req.tenantId);
    return { success: true, data: { accounts } };
  }

  // ─── Calendar ─────────────────────────────────────────────────────────────

  @Get('calendar')
  async getCalendar(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Req() req: any,
  ) {
    const data = await this.socialService.getCalendar(req.tenantId, startDate, endDate);
    return { success: true, data };
  }

  // ─── Platform Stats ───────────────────────────────────────────────────────

  @Get('stats')
  async getStats(@Req() req: any) {
    const data = await this.socialService.getPlatformStats(req.tenantId);
    return { success: true, data };
  }

  // ─── Posts ────────────────────────────────────────────────────────────────

  @Get('posts')
  async listPosts(@Query() query: any, @Req() req: any) {
    const data = await this.socialService.listPosts(req.tenantId, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      status: query.status,
      platform: query.platform,
      search: query.search,
    });
    return { success: true, data };
  }

  @Post('posts')
  async createPost(@Body() body: any, @Req() req: any) {
    const post = await this.socialService.createPost(req.tenantId, req.user.id, body);
    return { success: true, data: post };
  }

  @Get('posts/:id')
  async getPost(@Param('id') id: string, @Req() req: any) {
    const post = await this.socialService.getPost(req.tenantId, id);
    return { success: true, data: post };
  }

  @Put('posts/:id')
  async updatePost(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const post = await this.socialService.updatePost(req.tenantId, id, body);
    return { success: true, data: post };
  }

  @Delete('posts/:id')
  async deletePost(@Param('id') id: string, @Req() req: any) {
    await this.socialService.deletePost(req.tenantId, id);
    return { success: true, message: 'Post deleted' };
  }

  @Post('posts/:id/publish')
  async publishNow(@Param('id') id: string, @Req() req: any) {
    const post = await this.socialService.publishNow(req.tenantId, id);
    return { success: true, data: post };
  }

  @Post('posts/:id/duplicate')
  async duplicatePost(@Param('id') id: string, @Req() req: any) {
    const post = await this.socialService.duplicatePost(req.tenantId, req.user.id, id);
    return { success: true, data: post };
  }

  @Post('posts/:id/approve')
  async approvePost(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const result = await this.socialService.approvePost(
      req.tenantId,
      id,
      req.user.id,
      body.approved,
      body.comment,
    );
    return { success: true, data: result };
  }
}
