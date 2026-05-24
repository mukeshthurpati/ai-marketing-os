import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { PlanService } from './plan.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('plans')
export class PlanController {
  constructor(private planService: PlanService) {}

  @Get()
  async findAll() {
    const plans = await this.planService.findAll();
    return { success: true, data: plans };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    const plan = await this.planService.findById(id);
    return { success: true, data: plan };
  }
}
