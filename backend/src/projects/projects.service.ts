import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, tenantId: string) {
    return this.prisma.project.create({
      data: { ...data, tenantId },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.project.findMany({
      where: { tenantId },
      include: { costCodes: true },
    });
  }

  async findById(id: string, tenantId: string) {
    return this.prisma.project.findFirst({
      where: { id, tenantId },
      include: {
        costCodes: true,
        dailyReports:{ take: 10, orderBy: { date: 'desc' } },
        timeEntries: { take: 10, orderBy: { date: 'desc' } },
      },
    });
  }

  async update(id: string, data: any, tenantId: string) {
    return this.prisma.project.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, tenantId: string) {
    return this.prisma.project.delete({
      where: { id },
    });
  }

  async getDashboard(id: string, tenantId: string) {
    const project = await this.findById(id, tenantId);
    const dailyReports = await this.prisma.dailyReport.findMany({
      where: { projectId: id },
      orderBy: { date: 'desc' },
      take: 30,
    });

    const timeEntries = await this.prisma.timeEntry.findMany({
      where: { projectId: id },
      include: { costCode: true, user: true },
    });

    return {
      ...project,
      dailyReports,
      timeEntries,
    };
  }
}
