import {
  Controller, Get, Post, Put, Delete, Body,
  Param, UseGuards, Req,
} from '@nestjs/common';
import { BrandKitService } from './brand-kit.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('brand-kits')
@UseGuards(JwtAuthGuard, TenantGuard)
export class BrandKitController {
  constructor(private brandKitService: BrandKitService) {}

  @Get()
  async findAll(@Req() req: any) {
    const kits = await this.brandKitService.findAll(req.tenantId);
    return { success: true, data: { kits } };
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const kit = await this.brandKitService.create(req.tenantId, body);
    return { success: true, data: kit };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const kit = await this.brandKitService.findOne(req.tenantId, id);
    return { success: true, data: kit };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const kit = await this.brandKitService.update(req.tenantId, id, body);
    return { success: true, data: kit };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any) {
    await this.brandKitService.delete(req.tenantId, id);
    return { success: true, message: 'Brand kit deleted' };
  }

  @Post(':id/set-default')
  async setDefault(@Param('id') id: string, @Req() req: any) {
    const kit = await this.brandKitService.setDefault(req.tenantId, id);
    return { success: true, data: kit };
  }
}
