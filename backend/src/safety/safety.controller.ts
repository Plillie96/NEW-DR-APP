import { Controller, Get, Post, Put, Body, Param, UseGuards, Request, Query, Delete } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { SafetyService } from './safety.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('safety')
@Controller('safety')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SafetyController {
  constructor(private service: SafetyService) {}

  @Get('checklists')
  findAllChecklists(@Request() req: ExpressRequest) {
    return this.service.findAllChecklists((req as any).user.tenantId);
  }

  @Get('checklists/:id')
  findChecklistById(@Param('id') id: string) {
    return this.service.findChecklistById(id);
  }

  @Post('observations')
  createObservation(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.createObservation(data, (req as any).user.tenantId, (req as any).user.sub);
  }

  @Put('observations/:id')
  updateObservation(@Param('id') id: string, @Body() data: any) {
    return this.service.updateObservation(id, data);
  }

  @Get('observations')
  findObservations(@Query('checklistId') checklistId: string, @Request() req: ExpressRequest) {
    return this.service.findObservations((req as any).user.tenantId, checklistId);
  }

  @Delete('observations/:id')
  deleteObservation(@Param('id') id: string) {
    return this.service.deleteObservation(id);
  }
}
