import {
  Controller, Get, Post, Put, Delete, Body,
  Param, UseGuards, Req,
} from '@nestjs/common';
import { BrandVoiceService } from './brand-voice.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('brand-voices')
@UseGuards(JwtAuthGuard, TenantGuard)
export class BrandVoiceController {
  constructor(private brandVoiceService: BrandVoiceService) {}

  @Get()
  async findAll(@Req() req: any) {
    const voices = await this.brandVoiceService.findAll(req.tenantId);
    return { success: true, data: { voices } };
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const voice = await this.brandVoiceService.create(req.tenantId, body);
    return { success: true, data: voice };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const voice = await this.brandVoiceService.update(req.tenantId, id, body);
    return { success: true, data: voice };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any) {
    await this.brandVoiceService.delete(req.tenantId, id);
    return { success: true, message: 'Brand voice deleted' };
  }

  @Post('generate')
  async generate(@Body() body: any, @Req() req: any) {
    const result = await this.brandVoiceService.generateContent(
      req.tenantId,
      body.voiceId,
      body.contentType,
      body.topic,
    );
    return { success: true, data: result };
  }
}
