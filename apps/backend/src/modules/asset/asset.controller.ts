import {
  Controller, Get, Post, Put, Delete, Body,
  Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { AssetService } from './asset.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';

@Controller('assets')
@UseGuards(JwtAuthGuard, TenantGuard)
export class AssetController {
  constructor(private assetService: AssetService) {}

  // ─── Storage ──────────────────────────────────────────────────────────────

  @Get('storage')
  async getStorage(@Req() req: any) {
    const data = await this.assetService.getStorageUsage(req.tenantId);
    return { success: true, data };
  }

  // ─── Folders ──────────────────────────────────────────────────────────────

  @Get('folders')
  async getFolders(@Req() req: any, @Query('parentId') parentId?: string) {
    const folders = await this.assetService.getFolders(req.tenantId, parentId);
    return { success: true, data: { folders } };
  }

  @Post('folders')
  async createFolder(@Body() body: any, @Req() req: any) {
    const folder = await this.assetService.createFolder(req.tenantId, req.user.id, body);
    return { success: true, data: folder };
  }

  @Put('folders/:id')
  async renameFolder(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const folder = await this.assetService.renameFolder(req.tenantId, id, body.name);
    return { success: true, data: folder };
  }

  @Delete('folders/:id')
  async deleteFolder(@Param('id') id: string, @Req() req: any) {
    await this.assetService.deleteFolder(req.tenantId, id);
    return { success: true, message: 'Folder deleted' };
  }

  // ─── Upload ───────────────────────────────────────────────────────────────

  @Post('upload-url')
  async getUploadUrl(@Body() body: any, @Req() req: any) {
    const data = await this.assetService.getUploadUrl(
      req.tenantId,
      body.fileName,
      body.mimeType,
      body.size ?? 0,
    );
    return { success: true, data };
  }

  // ─── Assets ───────────────────────────────────────────────────────────────

  @Get()
  async list(@Query() query: any, @Req() req: any) {
    const data = await this.assetService.listAssets(req.tenantId, {
      page: query.page ? +query.page : 1,
      limit: query.limit ? +query.limit : 20,
      type: query.type,
      folderId: query.folderId,
      search: query.search,
    });
    return { success: true, data };
  }

  @Post()
  async create(@Body() body: any, @Req() req: any) {
    const asset = await this.assetService.createAsset(req.tenantId, body);
    return { success: true, data: asset };
  }

  @Get(':id')
  async getOne(@Param('id') id: string, @Req() req: any) {
    const asset = await this.assetService.getAsset(req.tenantId, id);
    return { success: true, data: asset };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const asset = await this.assetService.updateAsset(req.tenantId, id, body);
    return { success: true, data: asset };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any) {
    await this.assetService.deleteAsset(req.tenantId, id);
    return { success: true, message: 'Asset deleted' };
  }

  @Post('bulk-delete')
  async bulkDelete(@Body() body: { ids: string[] }, @Req() req: any) {
    const data = await this.assetService.bulkDelete(req.tenantId, body.ids);
    return { success: true, data };
  }

  @Post('move')
  async move(@Body() body: { ids: string[]; folderId: string | null }, @Req() req: any) {
    const data = await this.assetService.moveAssets(req.tenantId, body.ids, body.folderId);
    return { success: true, data };
  }
}
