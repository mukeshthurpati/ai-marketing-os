import {
  Controller, Get, Post, Body, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { SupportService } from './support.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('support')
@UseGuards(JwtAuthGuard, TenantGuard)
export class SupportController {
  constructor(private supportService: SupportService) {}

  @Get('faqs')
  async getFAQs() {
    const categories = await this.supportService.getFAQCategories();
    return { success: true, data: { categories } };
  }

  @Get('faqs/search')
  async searchFAQs(@Query('q') q: string) {
    const results = await this.supportService.searchFAQ(q ?? '');
    return { success: true, data: { results } };
  }

  @Get('tickets')
  async listTickets(@Query() query: any, @Req() req: any) {
    const data = await this.supportService.listTickets(req.tenantId, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      status: query.status,
    });
    return { success: true, data };
  }

  @Post('tickets')
  async createTicket(@Body() body: any, @Req() req: any) {
    const ticket = await this.supportService.createTicket(req.tenantId, req.user.id, body);
    return { success: true, data: ticket };
  }

  @Get('tickets/:id')
  async getTicket(@Param('id') id: string, @Req() req: any) {
    const ticket = await this.supportService.getTicket(req.tenantId, id);
    return { success: true, data: ticket };
  }

  @Post('tickets/:id/status')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }, @Req() req: any) {
    const ticket = await this.supportService.updateTicketStatus(req.tenantId, id, body.status);
    return { success: true, data: ticket };
  }
}
