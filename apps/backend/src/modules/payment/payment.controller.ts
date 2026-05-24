import {
  Controller, Get, Post, Body, Req, UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { IsEnum, IsString, IsUUID } from 'class-validator';

class CreateOrderDto {
  @IsUUID()
  planId: string;

  @IsEnum(['monthly', 'yearly'])
  billingCycle: 'monthly' | 'yearly';
}

class VerifyPaymentDto {
  @IsString()
  orderId: string;

  @IsString()
  razorpayOrderId: string;

  @IsString()
  razorpayPaymentId: string;

  @IsString()
  razorpaySignature: string;
}

@Controller('payments')
@UseGuards(JwtAuthGuard, TenantGuard)
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  @Post('create-order')
  async createOrder(@Body() dto: CreateOrderDto, @Req() req: any) {
    const order = await this.paymentService.createOrder(
      req.tenantId,
      req.user.id,
      dto.planId,
      dto.billingCycle,
    );
    return { success: true, data: order };
  }

  @Post('verify')
  async verify(@Body() dto: VerifyPaymentDto, @Req() req: any) {
    const result = await this.paymentService.verifyPayment(
      req.tenantId,
      dto.orderId,
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
    );
    return { success: true, data: result };
  }

  @Get('history')
  async getHistory(@Req() req: any) {
    const payments = await this.paymentService.getPaymentHistory(req.tenantId);
    return { success: true, data: payments };
  }

  @Get('invoices')
  async getInvoices(@Req() req: any) {
    const invoices = await this.paymentService.getInvoices(req.tenantId);
    return { success: true, data: invoices };
  }
}
