import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';import { Request as ExpressRequest } from 'express';import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../auth/constants/permissions';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('projects')
@Controller('projects')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post()
  @Permissions(PERMISSIONS.PROJECTS_CREATE)
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.projectsService.create(data, (req as any).user.tenantId);
  }

  @Get()
  @Permissions(PERMISSIONS.PROJECTS_READ)
  async getAll(@Request() req: ExpressRequest) {
    return this.projectsService.findAll((req as any).user.tenantId);
  }

  @Get(':id')
  @Permissions(PERMISSIONS.PROJECTS_READ)
  async getById(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.projectsService.findById(id, (req as any).user.tenantId);
  }

  @Get(':id/dashboard')
  @Permissions(PERMISSIONS.PROJECTS_READ)
  async getDashboard(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.projectsService.getDashboard(id, (req as any).user.tenantId);
  }

  @Put(':id')
  @Permissions(PERMISSIONS.PROJECTS_UPDATE)
  async update(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.projectsService.update(id, data, (req as any).user.tenantId);
  }

  @Delete(':id')
  @Permissions(PERMISSIONS.PROJECTS_DELETE)
  async delete(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.projectsService.delete(id, (req as any).user.tenantId);
  }
}
