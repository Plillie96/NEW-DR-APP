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
import { ConsumablesService } from './consumables.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request as ExpressRequest } from 'express';

@ApiTags('consumables')
@Controller('consumables')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ConsumablesController {
  constructor(private consumablesService: ConsumablesService) {}

  /**
   * Decrement consumable quantity (checkout)
   */
  @Post('checkout')
  async checkoutConsumable(@Body() data: any, @Request() req: ExpressRequest) {
    return this.consumablesService.decrementConsumable({
      ...data,
      tenantId: (req as any).user.tenantId,
    });
  }

  /**
   * Add stock (restock consumable)
   */
  @Post('restock')
  async restockConsumable(@Body() data: any, @Request() req: ExpressRequest) {
    return this.consumablesService.addStock({
      ...data,
      tenantId: (req as any).user.tenantId,
    });
  }

  /**
   * Get all items with low stock
   */
  @Get('low-stock')
  async getLowStockItems(@Request() req: ExpressRequest) {
    return this.consumablesService.getLowStockItems((req as any).user.tenantId);
  }

  /**
   * Get consumables by location
   */
  @Get('location/:locationId')
  async getByLocation(
    @Param('locationId') locationId: string,
    @Request() req: ExpressRequest,
  ) {
    return this.consumablesService.getConsumablesByLocation(
      locationId,
      (req as any).user.tenantId,
    );
  }

  /**
   * Get job-costing report
   */
  @Get('job-costing/:projectId')
  async getJobCostingReport(
    @Param('projectId') projectId: string,
    @Request() req: ExpressRequest,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.consumablesService.getJobCostingReport({
      projectId,
      tenantId: (req as any).user.tenantId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  /**
   * Get stock alerts
   */
  @Get('alerts')
  async getAlerts(
    @Request() req: ExpressRequest,
    @Query('status') status = 'active',
  ) {
    return this.consumablesService.getStockAlerts((req as any).user.tenantId, status);
  }

  /**
   * Acknowledge alert
   */
  @Post('alerts/:alertId/acknowledge')
  async acknowledgeAlert(@Param('alertId') alertId: string) {
    return this.consumablesService.acknowledgeAlert(alertId);
  }
}
