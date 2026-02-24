import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class IncidentsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new incident report
   */
  async create(data: any, tenantId: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Validate project exists if provided
    if (data.projectId) {
      const project = await this.prisma.project.findUnique({
        where: { id: data.projectId },
      });
      if (!project || project.tenantId !== tenantId) {
        throw new BadRequestException('Invalid project');
      }
    }

    return this.prisma.incidentReport.create({
      data: {
        title: data.title,
        description: data.description,
        severity: data.severity || 'major', // minor, major, critical
        type: data.type,
        date: new Date(data.date),
        location: data.location,
        reportedById: userId,
        projectId: data.projectId,
        tenantId,
      },
      include: {
        reportedBy: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: { select: { id: true, name: true } },
        investigator: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        media: true,
        actions: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  /**
   * Get all incidents for a tenant
   */
  async findAll(tenantId: string, filters?: any) {
    const where: any = { tenantId };

    if (filters?.projectId) {
      where.projectId = filters.projectId;
    }
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.severity) {
      where.severity = filters.severity;
    }

    return this.prisma.incidentReport.findMany({
      where,
      include: {
        reportedBy: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: { select: { id: true, name: true } },
        investigator: {
          select: { id: true, firstName: true, lastName: true },
        },
        media: true,
        actions: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: filters?.limit || 100,
      skip: filters?.offset || 0,
    });
  }

  /**
   * Get incident by ID
   */
  async findById(id: string, tenantId: string) {
    const incident = await this.prisma.incidentReport.findUnique({
      where: { id },
      include: {
        reportedBy: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: { select: { id: true, name: true } },
        investigator: {
          select: { id: true, firstName: true, lastName: true },
        },
        media: true,
        actions: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!incident || incident.tenantId !== tenantId) {
      throw new NotFoundException('Incident not found');
    }

    return incident;
  }

  /**
   * Update incident report
   */
  async update(id: string, data: any, tenantId: string) {
    const incident = await this.findById(id, tenantId);

    return this.prisma.incidentReport.update({
      where: { id },
      data: {
        title: data.title !== undefined ? data.title : incident.title,
        description: data.description !== undefined ? data.description : incident.description,
        severity: data.severity !== undefined ? data.severity : incident.severity,
        type: data.type !== undefined ? data.type : incident.type,
        location: data.location !== undefined ? data.location : incident.location,
        status: data.status !== undefined ? data.status : incident.status,
        investigatorId: data.investigatorId !== undefined ? data.investigatorId : incident.investigatorId,
        rootCause: data.rootCause !== undefined ? data.rootCause : incident.rootCause,
        updatedAt: new Date(),
      },
      include: {
        reportedBy: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: { select: { id: true, name: true } },
        investigator: {
          select: { id: true, firstName: true, lastName: true },
        },
        media: true,
        actions: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });
  }

  /**
   * Delete incident report
   */
  async delete(id: string, tenantId: string) {
    await this.findById(id, tenantId);

    return this.prisma.incidentReport.delete({
      where: { id },
    });
  }

  /**
   * Add media to incident
   */
  async addMedia(incidentId: string, mediaUrl: string, mediaType: string, tenantId: string) {
    const incident = await this.findById(incidentId, tenantId);

    return this.prisma.incidentMedia.create({
      data: {
        incidentId,
        url: mediaUrl,
        type: mediaType,
      },
    });
  }

  /**
   * Delete media from incident
   */
  async deleteMedia(mediaId: string, tenantId: string) {
    const media = await this.prisma.incidentMedia.findUnique({
      where: { id: mediaId },
      include: { incident: true },
    });

    if (!media || media.incident.tenantId !== tenantId) {
      throw new NotFoundException('Media not found');
    }

    return this.prisma.incidentMedia.delete({
      where: { id: mediaId },
    });
  }

  /**
   * Create corrective action
   */
  async createAction(incidentId: string, data: any, tenantId: string) {
    const incident = await this.findById(incidentId, tenantId);

    // Validate assignee
    const assignee = await this.prisma.user.findUnique({
      where: { id: data.assigneeId },
    });

    if (!assignee || assignee.tenantId !== tenantId) {
      throw new BadRequestException('Invalid assignee');
    }

    return this.prisma.correctiveAction.create({
      data: {
        incidentId,
        title: data.title,
        description: data.description,
        assigneeId: data.assigneeId,
        dueDate: new Date(data.dueDate),
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }

  /**
   * Update corrective action
   */
  async updateAction(actionId: string, data: any, tenantId: string) {
    const action = await this.prisma.correctiveAction.findUnique({
      where: { id: actionId },
      include: { incident: true },
    });

    if (!action || action.incident.tenantId !== tenantId) {
      throw new NotFoundException('Action not found');
    }

    return this.prisma.correctiveAction.update({
      where: { id: actionId },
      data: {
        title: data.title !== undefined ? data.title : action.title,
        description: data.description !== undefined ? data.description : action.description,
        assigneeId: data.assigneeId !== undefined ? data.assigneeId : action.assigneeId,
        dueDate: data.dueDate !== undefined ? new Date(data.dueDate) : action.dueDate,
        status: data.status !== undefined ? data.status : action.status,
        completedAt: data.status === 'completed' ? new Date() : action.completedAt,
        updatedAt: new Date(),
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }

  /**
   * Delete corrective action
   */
  async deleteAction(actionId: string, tenantId: string) {
    const action = await this.prisma.correctiveAction.findUnique({
      where: { id: actionId },
      include: { incident: true },
    });

    if (!action || action.incident.tenantId !== tenantId) {
      throw new NotFoundException('Action not found');
    }

    return this.prisma.correctiveAction.delete({
      where: { id: actionId },
    });
  }

  /**
   * Get overdue corrective actions for a tenant
   */
  async getOverdueActions(tenantId: string) {
    return this.prisma.correctiveAction.findMany({
      where: {
        status: { not: 'completed' },
        dueDate: { lt: new Date() },
        incident: { tenantId },
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
        incident: { select: { id: true, title: true } },
      },
      orderBy: { dueDate: 'asc' },
    });
  }
}
