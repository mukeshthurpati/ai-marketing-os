import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SystemRole } from '@prisma/client';

@Injectable()
export class TenantService {
  constructor(private prisma: PrismaService) {}

  async getTenant(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId, deletedAt: null },
      include: {
        profile: true,
        creditBalance: true,
        languageSetting: true,
        _count: { select: { members: true, videoProjects: true } },
      },
    });
    if (!tenant) throw new NotFoundException('Workspace not found');
    return tenant;
  }

  async updateTenant(tenantId: string, data: { name?: string; profile?: any }) {
    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.update({
        where: { id: tenantId },
        data: { name: data.name },
      });

      if (data.profile) {
        await tx.tenantProfile.upsert({
          where: { tenantId },
          create: { tenantId, companyName: data.name ?? tenant.name, ...data.profile },
          update: data.profile,
        });
      }
      return this.getTenant(tenantId);
    });
  }

  async getMembers(tenantId: string) {
    return this.prisma.tenantMember.findMany({
      where: { tenantId, isActive: true },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            status: true,
            lastLoginAt: true,
            profile: { select: { firstName: true, lastName: true, photoUrl: true } },
          },
        },
      },
    });
  }

  async inviteMember(tenantId: string, email: string, role: SystemRole, invitedBy: string) {
    const plan = await this.getPlanLimits(tenantId);
    const currentCount = await this.prisma.tenantMember.count({ where: { tenantId, isActive: true } });

    if (currentCount >= plan.maxTeamMembers) {
      throw new ForbiddenException(`Team limit reached (${plan.maxTeamMembers}). Upgrade your plan.`);
    }

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          status: 'PENDING_VERIFICATION',
          systemRole: role,
          profile: { create: { firstName: email.split('@')[0] } },
        },
      });
    }

    const existingMembership = await this.prisma.tenantMember.findUnique({
      where: { tenantId_userId: { tenantId, userId: user.id } },
    });

    if (existingMembership?.isActive) throw new ConflictException('User is already a member');

    return this.prisma.tenantMember.upsert({
      where: { tenantId_userId: { tenantId, userId: user.id } },
      create: { tenantId, userId: user.id, role, invitedBy },
      update: { role, isActive: true, invitedBy },
    });
  }

  async updateMemberRole(tenantId: string, memberId: string, role: SystemRole, requesterId: string) {
    const requester = await this.prisma.tenantMember.findUnique({
      where: { tenantId_userId: { tenantId, userId: requesterId } },
    });

    if (!requester || requester.role === SystemRole.VIEWER || requester.role === SystemRole.EDITOR) {
      throw new ForbiddenException('Only admins can change member roles');
    }
    if (memberId === requesterId) throw new ForbiddenException('Cannot change your own role');

    return this.prisma.tenantMember.update({
      where: { tenantId_userId: { tenantId, userId: memberId } },
      data: { role },
    });
  }

  async removeMember(tenantId: string, memberId: string, requesterId: string) {
    if (memberId === requesterId) throw new ForbiddenException('Cannot remove yourself');
    const member = await this.prisma.tenantMember.findUnique({
      where: { tenantId_userId: { tenantId, userId: memberId } },
    });
    if (!member) throw new NotFoundException('Member not found');
    if (member.role === SystemRole.TENANT_OWNER) throw new ForbiddenException('Cannot remove the workspace owner');

    return this.prisma.tenantMember.update({
      where: { tenantId_userId: { tenantId, userId: memberId } },
      data: { isActive: false },
    });
  }

  async getUsageStats(tenantId: string) {
    const [creditBalance, projectCount, jobCount, storageUsed] = await Promise.all([
      this.prisma.creditBalance.findUnique({ where: { tenantId } }),
      this.prisma.videoProject.count({ where: { tenantId, deletedAt: null } }),
      this.prisma.videoJob.count({ where: { tenantId } }),
      this.prisma.assetLibrary.aggregate({ where: { tenantId }, _sum: { size: true } }),
    ]);

    return {
      credits: creditBalance,
      projects: projectCount,
      jobs: jobCount,
      storageBytes: storageUsed._sum.size ?? 0n,
    };
  }

  private async getPlanLimits(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    const plan = await this.prisma.plan.findUnique({ where: { tier: tenant?.plan } });
    return plan ?? { maxTeamMembers: 1 };
  }
}
