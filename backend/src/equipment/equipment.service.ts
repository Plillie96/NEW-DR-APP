import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EquipmentService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, tenantId: string) {
    return this.prisma.equipment.create({
      data: { ...data, tenantId },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.equipment.findMany({
      where: { tenantId },
      include: { maintenanceRecords: true, usageLogs: true },
    });
  }

  async findById(id: string) {
    return this.prisma.equipment.findUnique({
      where: { id },
      include: { maintenanceRecords: true, usageLogs: true },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.equipment.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.equipment.delete({ where: { id } });
  }
}
