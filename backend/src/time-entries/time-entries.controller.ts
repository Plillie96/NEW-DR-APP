import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query, Request } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { TimeEntriesService } from './time-entries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('time-entries')
@Controller('time-entries')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TimeEntriesController {
  constructor(private service: TimeEntriesService) {}

  @Post()
  create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.service.create({ ...data, userId: (req as any).user.sub });
  }

  @Get()
  findAll(@Query('projectId') projectId: string) {
    return this.service.findAll(projectId);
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
