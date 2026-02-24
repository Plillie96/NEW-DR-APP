import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private service: InventoryService) {}

  @Post('items')
  createItem(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.createItem(data, (req as any).user.tenantId);
  }

  @Get('items')
  findAllItems(@Request() req: ExpressRequest) {
    return this.service.findAllItems((req as any).user.tenantId);
  }

  @Get('items/:id')
  findItemById(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.service.findItemById(id, (req as any).user.tenantId);
  }

  @Get('items/lookup')
  findItemByCode(@Query('code') code: string, @Request() req: ExpressRequest) {
    return this.service.findItemByCode(code, (req as any).user.tenantId);
  }

  @Put('items/:id')
  updateItem(@Param('id') id: string, @Body() data: any) {
    return this.service.updateItem(id, data);
  }

  @Delete('items/:id')
  deleteItem(@Param('id') id: string) {
    return this.service.deleteItem(id);
  }

  @Post('movements')
  logMovement(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.logMovement(data, (req as any).user.tenantId);
  }
}
