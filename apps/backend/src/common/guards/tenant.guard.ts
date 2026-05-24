import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SystemRole } from '@prisma/client';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new ForbiddenException('Authentication required');

    // Super admins bypass tenant checks
    if (user.systemRole === SystemRole.SUPER_ADMIN) return true;

    const tenantId = request.headers['x-tenant-id'] || request.params.tenantId;
    if (!tenantId) throw new ForbiddenException('Tenant ID required');

    const membership = await this.prisma.tenantMember.findUnique({
      where: { tenantId_userId: { tenantId, userId: user.id } },
      include: { tenant: { select: { status: true } } },
    });

    if (!membership || !membership.isActive) {
      throw new ForbiddenException('You are not a member of this workspace');
    }

    if (membership.tenant.status === 'SUSPENDED') {
      throw new ForbiddenException('This workspace has been suspended');
    }

    // Attach to request so controllers can use it
    request.tenantId = tenantId;
    request.tenantRole = membership.role;
    user.role = membership.role;

    return true;
  }
}
