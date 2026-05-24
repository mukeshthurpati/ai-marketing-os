import {
  Controller, Get, Post, Put, Delete, Body,
  Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { CampaignService } from './campaign.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('campaigns')
@UseGuards(JwtAuthGuard, TenantGuard)
export class CampaignController {
  constructor(private campaignService: CampaignService) {}

  @Get()
  async findAll(@Query() query: any, @Req() req: any) {
    const data = await this.campaignService.findAll(req.tenantId, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      status: query.status,
      search: query.search,
    });
    return { success: true, data };
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const campaign = await this.campaignService.create(req.tenantId, body);
    return { success: true, data: campaign };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const campaign = await this.campaignService.findOne(req.tenantId, id);
    return { success: true, data: campaign };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const campaign = await this.campaignService.update(req.tenantId, id, body);
    return { success: true, data: campaign };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any) {
    await this.campaignService.delete(req.tenantId, id);
    return { success: true, message: 'Campaign deleted' };
  }

  @Post(':id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }, @Req() req: any) {
    const campaign = await this.campaignService.updateStatus(req.tenantId, id, body.status);
    return { success: true, data: campaign };
  }
}
