import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, tenantId: string, userId: string) {
    return this.prisma.document.create({
      data: { ...data, tenantId, createdById: userId },
      include: { versions: true, createdBy: true },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.document.findMany({
      where: { tenantId },
      include: { versions: true, createdBy: true },
    });
  }

  async findById(id: string) {
    return this.prisma.document.findUnique({
      where: { id },
      include: { versions: true, createdBy: true },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.document.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.document.delete({ where: { id } });
  }
}
