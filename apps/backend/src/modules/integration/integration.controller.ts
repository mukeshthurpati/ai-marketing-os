import { Controller, UseGuards } from '@nestjs/common';
import { IntegrationService } from './integration.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationController {
  constructor(private integrationService: IntegrationService) {}
}
