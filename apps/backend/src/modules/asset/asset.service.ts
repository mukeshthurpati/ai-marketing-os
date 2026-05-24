import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AssetType } from '@prisma/client';
import * as crypto from 'crypto';
import * as path from 'path';

@Injectable()
export class AssetService {
  constructor(private prisma: PrismaService) {}

  // ─── Folders ─────────────────────────────────────────────────────────────

  async getFolders(tenantId: string, parentId?: string) {
    return this.prisma.assetFolder.findMany({
      where: { tenantId, parentId: parentId ?? null },
      include: {
        _count: { select: { assets: true, children: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async createFolder(tenantId: string, userId: string, data: { name: string; parentId?: string; color?: string }) {
    if (data.parentId) {
      const parent = await this.prisma.assetFolder.findFirst({
        where: { id: data.parentId, tenantId },
      });
      if (!parent) throw new NotFoundException('Parent folder not found');
    }
    return this.prisma.assetFolder.create({
      data: {
        tenantId,
        userId,
        name: data.name,
        parentId: data.parentId ?? null,
        color: data.color ?? null,
      },
    });
  }

  async renameFolder(tenantId: string, folderId: string, name: string) {
    const folder = await this.prisma.assetFolder.findFirst({
      where: { id: folderId, tenantId },
    });
    if (!folder) throw new NotFoundException('Folder not found');
    return this.prisma.assetFolder.update({ where: { id: folderId }, data: { name } });
  }

  async deleteFolder(tenantId: string, folderId: string) {
    const folder = await this.prisma.assetFolder.findFirst({
      where: { id: folderId, tenantId },
    });
    if (!folder) throw new NotFoundException('Folder not found');
    // Unset folder for assets in this folder
    await this.prisma.assetLibrary.updateMany({
      where: { folderId, tenantId },
      data: { folderId: null },
    });
    await this.prisma.assetFolder.delete({ where: { id: folderId } });
  }

  // ─── Assets ──────────────────────────────────────────────────────────────

  async listAssets(
    tenantId: string,
    params: {
      page?: number;
      limit?: number;
      type?: string;
      folderId?: string;
      search?: string;
    },
  ) {
    const { page = 1, limit = 20, type, folderId, search } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };
    if (type && type !== 'ALL') where.type = type as AssetType;
    if (folderId) where.folderId = folderId;
    if (search) where.name = { contains: search, mode: 'insensitive' };

    const [assets, total] = await Promise.all([
      this.prisma.assetLibrary.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          folder: { select: { id: true, name: true } },
        },
      }),
      this.prisma.assetLibrary.count({ where }),
    ]);

    return {
      assets: assets.map((a) => ({
        ...a,
        size: a.size ? Number(a.size) : null,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAsset(tenantId: string, id: string) {
    const asset = await this.prisma.assetLibrary.findFirst({
      where: { id, tenantId },
      include: { folder: { select: { id: true, name: true } } },
    });
    if (!asset) throw new NotFoundException('Asset not found');
    return { ...asset, size: asset.size ? Number(asset.size) : null };
  }

  /**
   * Generate a presigned upload URL.
   * In production this would call S3/R2/GCS. For now we return a mock signed URL
   * pointing to our own file-upload endpoint.
   */
  async getUploadUrl(
    tenantId: string,
    fileName: string,
    mimeType: string,
    size: number,
  ) {
    const ext = path.extname(fileName).toLowerCase();
    const storageKey = `tenants/${tenantId}/assets/${Date.now()}-${crypto
      .randomBytes(8)
      .toString('hex')}${ext}`;

    const assetType = this.inferAssetType(mimeType);

    // In a real system: generate S3 presigned PUT URL
    // For mock: return a direct-upload endpoint on our own API
    const uploadUrl = `${process.env.BACKEND_URL ?? 'http://localhost:3001'}/api/assets/upload-complete`;

    return {
      uploadUrl,
      storageKey,
      assetType,
      fields: {
        tenantId,
        storageKey,
        mimeType,
        fileName,
      },
    };
  }

  async createAsset(
    tenantId: string,
    data: {
      name: string;
      type: string;
      url: string;
      thumbnailUrl?: string;
      storageKey: string;
      size?: number;
      mimeType?: string;
      width?: number;
      height?: number;
      duration?: number;
      folderId?: string;
      tags?: string[];
    },
  ) {
    const assetType = (data.type as AssetType) || this.inferAssetType(data.mimeType ?? '');
    return this.prisma.assetLibrary.create({
      data: {
        tenantId,
        name: data.name,
        type: assetType,
        url: data.url,
        thumbnailUrl: data.thumbnailUrl ?? null,
        storageKey: data.storageKey,
        size: data.size ? BigInt(data.size) : null,
        mimeType: data.mimeType ?? null,
        width: data.width ?? null,
        height: data.height ?? null,
        duration: data.duration ?? null,
        folderId: data.folderId ?? null,
        tags: data.tags ?? [],
      },
    });
  }

  async updateAsset(tenantId: string, id: string, data: { name?: string; folderId?: string; tags?: string[] }) {
    const asset = await this.prisma.assetLibrary.findFirst({ where: { id, tenantId } });
    if (!asset) throw new NotFoundException('Asset not found');
    return this.prisma.assetLibrary.update({ where: { id }, data });
  }

  async deleteAsset(tenantId: string, id: string) {
    const asset = await this.prisma.assetLibrary.findFirst({ where: { id, tenantId } });
    if (!asset) throw new NotFoundException('Asset not found');
    await this.prisma.assetLibrary.delete({ where: { id } });
  }

  async getStorageUsage(tenantId: string) {
    const result = await this.prisma.assetLibrary.aggregate({
      where: { tenantId },
      _sum: { size: true },
      _count: { id: true },
    });

    const usedBytes = result._sum.size ? Number(result._sum.size) : 0;
    const usedGB = usedBytes / (1024 * 1024 * 1024);

    // Get max storage from plan table
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    const plan = tenant ? await this.prisma.plan.findUnique({ where: { tier: tenant.plan } }) : null;
    const maxBytes = plan ? Number(plan.maxStorageBytes) : 5 * 1024 * 1024 * 1024;
    const maxGB = maxBytes / (1024 * 1024 * 1024);

    return {
      usedBytes,
      usedGB: Math.round(usedGB * 100) / 100,
      maxGB,
      usedPercent: Math.round((usedGB / maxGB) * 100),
      totalAssets: result._count.id,
    };
  }

  async bulkDelete(tenantId: string, ids: string[]) {
    const { count } = await this.prisma.assetLibrary.deleteMany({
      where: { id: { in: ids }, tenantId },
    });
    return { deleted: count };
  }

  async moveAssets(tenantId: string, ids: string[], folderId: string | null) {
    if (folderId) {
      const folder = await this.prisma.assetFolder.findFirst({ where: { id: folderId, tenantId } });
      if (!folder) throw new NotFoundException('Folder not found');
    }
    const { count } = await this.prisma.assetLibrary.updateMany({
      where: { id: { in: ids }, tenantId },
      data: { folderId: folderId ?? null },
    });
    return { moved: count };
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private inferAssetType(mimeType: string): AssetType {
    if (mimeType.startsWith('video/')) return AssetType.VIDEO;
    if (mimeType.startsWith('audio/')) return AssetType.AUDIO;
    if (mimeType.startsWith('image/')) return AssetType.IMAGE;
    if (mimeType.includes('font')) return AssetType.FONT;
    return AssetType.IMAGE;
  }
}
