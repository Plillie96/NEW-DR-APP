import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getLaborAnalytics(projectId: string) {
    const timeEntries = await this.prisma.timeEntry.findMany({
      where: { projectId },
      include: { costCode: true, user: true },
    });

    const grouped = timeEntries.reduce((acc: any, entry: any) => {
      const code = entry.costCode?.code || 'N/A';
      if (!acc[code]) {
        acc[code] = { hours: 0, count: 0 };
      }
      acc[code].hours += entry.hours;
      acc[code].count += 1;
      return acc;
    }, {});

    return Object.entries(grouped).map(([code, data]: [string, any]) => ({
      costCode: code,
      ...data,
    }));
  }

  async getInventoryAnalytics(tenantId: string) {
    const items = await this.prisma.inventoryItem.findMany({
      where: { tenantId },
      include: { assignments: true },
    });

    return items.map((item: any) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      totalQuantity: item.assignments.reduce((sum: number, a: any) => sum + a.quantity, 0),
      locations: item.assignments.length,
    }));
  }

  async getSafetyMetrics(tenantId: string) {
    const observations = await this.prisma.safetyObservation.findMany({
      include: { checklist: true },
    });

    return {
      totalObservations: observations.length,
      bySeverity: {
        low: observations.filter((o: any) => o.severity === 'low').length,
        medium: observations.filter((o: any) => o.severity === 'medium').length,
        high: observations.filter((o: any) => o.severity === 'high').length,
      },
    };
  }
}
