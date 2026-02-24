import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { IncidentsService } from './incidents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { PERMISSIONS } from '../auth/constants/permissions';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('incidents')
@Controller('incidents')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class IncidentsController {
  constructor(private incidentsService: IncidentsService) {}

  /**
   * Create a new incident report
   */
  @Post()
  @Permissions(PERMISSIONS.INCIDENTS_CREATE)
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.incidentsService.create(data, (req as any).user.tenantId, (req as any).user.sub);
  }

  /**
   * Get all incidents
   */
  @Get()
  @Permissions(PERMISSIONS.INCIDENTS_READ)
  async getAll(
    @Request() req: ExpressRequest,
    @Query('projectId') projectId?: string,
    @Query('status') status?: string,
    @Query('severity') severity?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.incidentsService.findAll((req as any).user.tenantId, {
      projectId,
      status,
      severity,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
    });
  }

  /**
   * Get incident by ID
   */
  @Get(':id')
  @Permissions(PERMISSIONS.INCIDENTS_READ)
  async getById(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.incidentsService.findById(id, (req as any).user.tenantId);
  }

  /**
   * Update incident report
   */
  @Put(':id')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async update(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.incidentsService.update(id, data, (req as any).user.tenantId);
  }

  /**
   * Delete incident report
   */
  @Delete(':id')
  @Permissions(PERMISSIONS.INCIDENTS_DELETE)
  async delete(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.incidentsService.delete(id, (req as any).user.tenantId);
  }

  /**
   * Add media to incident
   */
  @Post(':id/media')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async addMedia(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.incidentsService.addMedia(id, data.url, data.type, (req as any).user.tenantId);
  }

  /**
   * Delete media from incident
   */
  @Delete('media/:mediaId')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async deleteMedia(@Param('mediaId') mediaId: string, @Request() req: ExpressRequest) {
    return this.incidentsService.deleteMedia(mediaId, (req as any).user.tenantId);
  }

  /**
   * Create corrective action
   */
  @Post(':id/actions')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async createAction(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.incidentsService.createAction(id, data, (req as any).user.tenantId);
  }

  /**
   * Update corrective action
   */
  @Put('actions/:actionId')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async updateAction(@Param('actionId') actionId: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.incidentsService.updateAction(actionId, data, (req as any).user.tenantId);
  }

  /**
   * Delete corrective action
   */
  @Delete('actions/:actionId')
  @Permissions(PERMISSIONS.INCIDENTS_UPDATE)
  async deleteAction(@Param('actionId') actionId: string, @Request() req: ExpressRequest) {
    return this.incidentsService.deleteAction(actionId, (req as any).user.tenantId);
  }

  /**
   * Get overdue corrective actions
   */
  @Get('actions/overdue')
  @Permissions(PERMISSIONS.INCIDENTS_READ)
  async getOverdueActions(@Request() req: ExpressRequest) {
    return this.incidentsService.getOverdueActions((req as any).user.tenantId);
  }
}
