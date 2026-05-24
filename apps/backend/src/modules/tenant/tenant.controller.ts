import { Controller, Get, Put, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { SystemRole } from '@prisma/client';
import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';

class InviteMemberDto {
  @IsEmail()
  email: string;

  @IsEnum(SystemRole)
  role: SystemRole;
}

class UpdateMemberRoleDto {
  @IsEnum(SystemRole)
  role: SystemRole;
}

class UpdateTenantDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsOptional()
  profile?: any;
}

@Controller('tenants')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class TenantController {
  constructor(private tenantService: TenantService) {}

  @Get('current')
  getCurrent(@TenantId() tenantId: string) {
    return this.tenantService.getTenant(tenantId);
  }

  @Put('current')
  @Roles(SystemRole.TENANT_OWNER, SystemRole.TENANT_ADMIN)
  update(@TenantId() tenantId: string, @Body() dto: UpdateTenantDto) {
    return this.tenantService.updateTenant(tenantId, dto);
  }

  @Get('current/members')
  getMembers(@TenantId() tenantId: string) {
    return this.tenantService.getMembers(tenantId);
  }

  @Post('current/members/invite')
  @Roles(SystemRole.TENANT_OWNER, SystemRole.TENANT_ADMIN)
  inviteMember(
    @TenantId() tenantId: string,
    @Body() dto: InviteMemberDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tenantService.inviteMember(tenantId, dto.email, dto.role, userId);
  }

  @Put('current/members/:memberId/role')
  @Roles(SystemRole.TENANT_OWNER, SystemRole.TENANT_ADMIN)
  updateMemberRole(
    @TenantId() tenantId: string,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateMemberRoleDto,
    @CurrentUser('id') requesterId: string,
  ) {
    return this.tenantService.updateMemberRole(tenantId, memberId, dto.role, requesterId);
  }

  @Delete('current/members/:memberId')
  @Roles(SystemRole.TENANT_OWNER, SystemRole.TENANT_ADMIN)
  removeMember(
    @TenantId() tenantId: string,
    @Param('memberId') memberId: string,
    @CurrentUser('id') requesterId: string,
  ) {
    return this.tenantService.removeMember(tenantId, memberId, requesterId);
  }

  @Get('current/usage')
  getUsage(@TenantId() tenantId: string) {
    return this.tenantService.getUsageStats(tenantId);
  }
}
