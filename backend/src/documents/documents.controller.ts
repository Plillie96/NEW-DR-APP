import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';import { Request as ExpressRequest } from 'express';import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('documents')
@Controller('documents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  @Post()
  create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.create(data, (req as any).user.tenantId, (req as any).user.sub);
  }

  @Get()
  findAll(@Request() req: ExpressRequest) {
    return this.service.findAll((req as any).user.tenantId);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
