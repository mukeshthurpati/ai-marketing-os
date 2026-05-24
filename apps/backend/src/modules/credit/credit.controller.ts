import { Controller, Get, Post, Body, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { CreditService } from './credit.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { SystemRole } from '@prisma/client';
import { IsNumber, IsString, Min, IsOptional } from 'class-validator';

class AddCreditsDto {
  @IsNumber()
  @Min(1)
  amount: number;

  @IsString()
  description: string;

  @IsString()
  tenantId: string;
}

class EstimateCostDto {
  @IsString()
  operation: string;

  @IsOptional()
  @IsNumber()
  durationMinutes?: number;
}

@Controller('credits')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class CreditController {
  constructor(private creditService: CreditService) {}

  @Get('balance')
  getBalance(@TenantId() tenantId: string) {
    return this.creditService.getBalance(tenantId);
  }

  @Get('transactions')
  getTransactions(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.creditService.getTransactionHistory(tenantId, page, Math.min(limit, 100));
  }

  @Post('estimate')
  estimateCost(@Body() dto: EstimateCostDto) {
    return this.creditService.estimateCost(dto.operation, dto.durationMinutes);
  }

  @Post('admin/add')
  @Roles(SystemRole.SUPER_ADMIN)
  addCreditsAdmin(@Body() dto: AddCreditsDto, @CurrentUser('id') adminId: string) {
    return this.creditService.addCreditsAdmin(dto.tenantId, adminId, dto.amount, dto.description);
  }
}
