import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SafetyService {
  constructor(private prisma: PrismaService) {}

  async findAllChecklists(tenantId: string) {
    return this.prisma.safetyChecklist.findMany({
      where: { tenantId },
      include: { items: true },
    });
  }

  async findChecklistById(id: string) {
    return this.prisma.safetyChecklist.findUnique({
      where: { id },
      include: { items: true },
    });
  }

  async createObservation(data: any, tenantId: string, userId: string) {
    const checklist = await this.ensureDefaultChecklist(tenantId);
    const type = data?.type || 'Observation';
    const description = data?.description || '';

    return this.prisma.safetyObservation.create({
      data: {
        checklistId: checklist.id,
        userId,
        responses: {},
        notes: `${type}${description ? `: ${description}` : ''}`,
        severity: data?.severity?.toLowerCase(),
      },
      include: { checklist: true, user: true },
    });
  }

  async findObservations(tenantId: string, checklistId?: string) {
    return this.prisma.safetyObservation.findMany({
      where: {
        checklistId,
        checklist: { tenantId },
      },
      include: { checklist: true, user: true },
    });
  }

  async updateObservation(id: string, data: any) {
    const type = data?.type || 'Observation';
    const description = data?.description || '';

    return this.prisma.safetyObservation.update({
      where: { id },
      data: {
        notes: `${type}${description ? `: ${description}` : ''}`,
        severity: data?.severity?.toLowerCase(),
      },
      include: { checklist: true, user: true },
    });
  }

  async deleteObservation(id: string) {
    return this.prisma.safetyObservation.delete({
      where: { id },
    });
  }

  private async ensureDefaultChecklist(tenantId: string) {
    const existing = await this.prisma.safetyChecklist.findFirst({
      where: { tenantId, name: 'General Observation' },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.safetyChecklist.create({
      data: {
        name: 'General Observation',
        description: 'Auto-generated checklist for ad-hoc observations',
        tenantId,
      },
    });
  }
}
