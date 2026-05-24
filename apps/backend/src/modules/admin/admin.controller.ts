import {
  Controller, Get, Post, Body, Query,
  UseGuards, Req,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('admins')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  async getDashboard() {
    const stats = await this.adminService.getDashboardStats();
    return { success: true, data: stats };
  }

  @Get('tenants')
  async getTenants(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
  ) {
    const data = await this.adminService.getTenants({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
    });
    return { success: true, data };
  }

  @Get('users')
  async getUsers(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
  ) {
    const data = await this.adminService.getUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
    });
    return { success: true, data };
  }

  @Get('logs')
  async getLogs(
    @Query('limit') limit = '50',
    @Query('level') level?: string,
  ) {
    const logs = await this.adminService.getLogs({ limit: parseInt(limit), level });
    return { success: true, data: { logs: Array.isArray(logs) ? logs : [] } };
  }

  @Get('jobs')
  async getJobs(
    @Query('limit') limit = '50',
    @Query('status') status?: string,
  ) {
    const jobs = await this.adminService.getJobs({ limit: parseInt(limit), status });
    return { success: true, data: { jobs } };
  }

  @Post('credits/grant')
  async grantCredits(
    @Body() body: { tenantId: string; amount: number; reason: string },
    @Req() req: any,
  ) {
    const result = await this.adminService.addCreditsToTenant(
      body.tenantId,
      body.amount,
      body.reason,
      req.user.id,
    );
    return { success: true, data: result };
  }
}
