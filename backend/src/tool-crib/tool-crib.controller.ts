import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ToolCribService } from './tool-crib.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request as ExpressRequest } from 'express';

@ApiTags('tool-crib')
@Controller('tool-crib')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ToolCribController {
  constructor(private toolCribService: ToolCribService) {}

  /**
   * Check out a tool
   * Body: { badgeQrCode, toolBarcode, jobsite?, expectedReturnAt?, notes?, checkoutLocationId? }
   */
  @Post('checkout')
  async checkoutTool(@Body() data: any, @Request() req: ExpressRequest) {
    return this.toolCribService.checkoutTool({
      ...data,
      tenantId: (req as any).user.tenantId,
    });
  }

  /**
   * Check in a tool
   * Body: { checkoutId, returnCondition, returnLocationId?, notes? }
   */
  @Post('checkin')
  async checkinTool(@Body() data: any, @Request() req: ExpressRequest) {
    return this.toolCribService.checkinTool({
      ...data,
      tenantId: (req as any).user.tenantId,
    });
  }

  /**
   * Get active checkouts (tools currently out)
   */
  @Get('checkouts/active')
  async getActiveCheckouts(
    @Request() req: ExpressRequest,
    @Query('jobsite') jobsite?: string,
    @Query('toolId') toolId?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.toolCribService.getActiveCheckouts((req as any).user.tenantId, {
      jobsite,
      toolId,
      employeeId,
    });
  }

  /**
   * Get checkout history for a tool
   */
  @Get('tools/:toolId/history')
  async getToolHistory(
    @Param('toolId') toolId: string,
    @Request() req: ExpressRequest,
    @Query('limit') limit?: string,
  ) {
    return this.toolCribService.getToolHistory(
      toolId,
      (req as any).user.tenantId,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * Get checkout history for an employee
   */
  @Get('employees/:employeeId/history')
  async getEmployeeHistory(
    @Param('employeeId') employeeId: string,
    @Request() req: ExpressRequest,
    @Query('limit') limit?: string,
  ) {
    return this.toolCribService.getEmployeeCheckoutHistory(
      employeeId,
      (req as any).user.tenantId,
      limit ? parseInt(limit) : 50,
    );
  }

  /**
   * Get tools currently at a jobsite
   */
  @Get('jobsites/:jobsite')
  async getJobsiteTools(
    @Param('jobsite') jobsite: string,
    @Request() req: ExpressRequest,
  ) {
    return this.toolCribService.getToolsAtJobsite(jobsite, (req as any).user.tenantId);
  }

  /**
   * Get tools with issues (damaged, missing, needs repair)
   */
  @Get('issues')
  async getToolIssues(@Request() req: ExpressRequest) {
    return this.toolCribService.getToolIssues((req as any).user.tenantId);
  }

  /**
   * Get audit trail
   */
  @Get('audit-trail')
  async getAuditTrail(
    @Request() req: ExpressRequest,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('toolId') toolId?: string,
    @Query('employeeId') employeeId?: string,
    @Query('type') type?: string,
  ) {
    return this.toolCribService.getAuditTrail((req as any).user.tenantId, {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      toolId,
      employeeId,
      type,
    });
  }

  /**
   * Get usage statistics
   */
  @Get('stats')
  async getStats(
    @Request() req: ExpressRequest,
    @Query('toolId') toolId?: string,
  ) {
    return this.toolCribService.getToolUsageStats((req as any).user.tenantId, toolId);
  }
}
