import { Controller, Get, UseGuards, Request, Param } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}

  @Get('labor/:projectId')
  getLaborAnalytics(@Param('projectId') projectId: string) {
    return this.service.getLaborAnalytics(projectId);
  }

  @Get('inventory')
  getInventoryAnalytics(@Request() req: ExpressRequest) {
    return this.service.getInventoryAnalytics((req as any).user.tenantId);
  }

  @Get('safety')
  getSafetyMetrics(@Request() req: ExpressRequest) {
    return this.service.getSafetyMetrics((req as any).user.tenantId);
  }
}
