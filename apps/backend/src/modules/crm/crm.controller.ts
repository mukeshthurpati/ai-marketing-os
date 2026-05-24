import { Controller, Get, Post, Body, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { CRMService } from './crm.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { TenantId } from '../../common/decorators/tenant-id.decorator';

@Controller('crm')
@UseGuards(JwtAuthGuard, TenantGuard)
export class CRMController {
  constructor(private crmService: CRMService) {}

  @Get('leads')
  getLeads(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.crmService.getLeads(tenantId, page);
  }

  @Post('leads')
  createLead(@TenantId() tenantId: string, @Body() data: any) {
    return this.crmService.createLead(tenantId, data);
  }

  @Get('inbox')
  getInbox(@TenantId() tenantId: string) {
    return this.crmService.getUnifiedInbox(tenantId);
  }
}
