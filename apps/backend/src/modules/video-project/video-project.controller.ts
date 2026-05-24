import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe, Sse, MessageEvent,
} from '@nestjs/common';
import { VideoProjectService, CreateProjectDto } from './video-project.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant-id.decorator';
import { SystemRole } from '@prisma/client';
import { IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { Observable, fromEvent, map } from 'rxjs';
import { EventEmitter2 } from '@nestjs/event-emitter';

class GenerateVideoDto {
  @IsBoolean()
  isPreview: boolean;

  @IsOptional()
  @IsNumber()
  durationMinutes?: number;
}

@Controller('video-projects')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class VideoProjectController {
  constructor(
    private videoProjectService: VideoProjectService,
    private events: EventEmitter2,
  ) {}

  @Post()
  @Roles(SystemRole.EDITOR, SystemRole.TENANT_ADMIN, SystemRole.TENANT_OWNER)
  create(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateProjectDto,
  ) {
    return this.videoProjectService.create(tenantId, userId, dto);
  }

  @Get()
  findAll(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('status') status?: string,
  ) {
    return this.videoProjectService.findAll(tenantId, page, Math.min(limit, 50), status);
  }

  @Get(':id')
  findOne(@TenantId() tenantId: string, @Param('id') id: string) {
    return this.videoProjectService.findOne(tenantId, id);
  }

  @Put(':id')
  @Roles(SystemRole.EDITOR, SystemRole.TENANT_ADMIN, SystemRole.TENANT_OWNER)
  update(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: Partial<CreateProjectDto>,
  ) {
    return this.videoProjectService.update(tenantId, userId, id, dto);
  }

  @Post(':id/generate-script')
  @Roles(SystemRole.EDITOR, SystemRole.TENANT_ADMIN, SystemRole.TENANT_OWNER)
  generateScript(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.videoProjectService.generateScript(tenantId, userId, id);
  }

  @Post(':id/generate')
  @Roles(SystemRole.EDITOR, SystemRole.TENANT_ADMIN, SystemRole.TENANT_OWNER)
  generateVideo(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: GenerateVideoDto,
  ) {
    return this.videoProjectService.generateVideo(tenantId, userId, id, dto);
  }

  @Get(':id/job/:jobId/status')
  getJobStatus(@TenantId() tenantId: string, @Param('jobId') jobId: string) {
    return this.videoProjectService.getJobStatus(tenantId, jobId);
  }

  // Server-Sent Events for real-time job status
  @Sse(':id/job/:jobId/stream')
  jobStatusStream(
    @TenantId() tenantId: string,
    @Param('jobId') jobId: string,
  ): Observable<MessageEvent> {
    return fromEvent(this.events as any, 'job.status').pipe(
      map((data: any) => ({
        data: data.jobId === jobId && data.tenantId === tenantId ? data : null,
      })),
    );
  }

  @Delete(':id')
  @Roles(SystemRole.EDITOR, SystemRole.TENANT_ADMIN, SystemRole.TENANT_OWNER)
  delete(
    @TenantId() tenantId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.videoProjectService.delete(tenantId, userId, id);
  }
}
