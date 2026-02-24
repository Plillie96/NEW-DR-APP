import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TimeEntriesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.timeEntry.create({ data });
  }

  async findAll(projectId?: string) {
    return this.prisma.timeEntry.findMany({
      where: { projectId },
      include: { costCode: true, user: true, project: true },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.timeEntry.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.timeEntry.delete({ where: { id } });
  }
}
