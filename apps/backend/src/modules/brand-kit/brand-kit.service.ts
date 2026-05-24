import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BrandKitService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.brandKit.findMany({
      where: { tenantId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(tenantId: string, id: string) {
    const kit = await this.prisma.brandKit.findFirst({ where: { id, tenantId } });
    if (!kit) throw new NotFoundException('Brand kit not found');
    return kit;
  }

  async create(tenantId: string, data: any) {
    if (data.isDefault) {
      await this.prisma.brandKit.updateMany({
        where: { tenantId, isDefault: true },
        data: { isDefault: false },
      });
    }
    return this.prisma.brandKit.create({
      data: {
        tenantId,
        name: data.name,
        logoUrl: data.logoUrl ?? null,
        colors: data.colors ?? null,
        fonts: data.fonts ?? null,
        voiceId: data.voiceId ?? null,
        captionStyle: data.captionStyle ?? null,
        watermarkUrl: data.watermarkUrl ?? null,
        isDefault: data.isDefault ?? false,
        metadata: data.metadata ?? null,
      },
    });
  }

  async update(tenantId: string, id: string, data: any) {
    const kit = await this.prisma.brandKit.findFirst({ where: { id, tenantId } });
    if (!kit) throw new NotFoundException('Brand kit not found');
    if (data.isDefault) {
      await this.prisma.brandKit.updateMany({
        where: { tenantId, isDefault: true, id: { not: id } },
        data: { isDefault: false },
      });
    }
    return this.prisma.brandKit.update({ where: { id }, data });
  }

  async delete(tenantId: string, id: string) {
    const kit = await this.prisma.brandKit.findFirst({ where: { id, tenantId } });
    if (!kit) throw new NotFoundException('Brand kit not found');
    if (kit.isDefault) throw new Error('Cannot delete the default brand kit');
    await this.prisma.brandKit.delete({ where: { id } });
  }

  async setDefault(tenantId: string, id: string) {
    const kit = await this.prisma.brandKit.findFirst({ where: { id, tenantId } });
    if (!kit) throw new NotFoundException('Brand kit not found');
    await this.prisma.brandKit.updateMany({ where: { tenantId }, data: { isDefault: false } });
    return this.prisma.brandKit.update({ where: { id }, data: { isDefault: true } });
  }
}
