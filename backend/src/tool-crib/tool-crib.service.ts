import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ToolCribService {
  constructor(private prisma: PrismaService) {}

  /**
   * Check out a tool or equipment item
   * Logs: "John took Hammer Drill #14 at 6:42 AM"
   */
  async checkoutTool(data: {
    badgeQrCode: string;
    toolBarcode: string;
    tenantId: string;
    jobsite?: string;
    expectedReturnAt?: Date;
    notes?: string;
    checkoutLocationId?: string;
  }) {
    // Find employee by badge
    const badge = await this.prisma.employeeBadge.findFirst({
      where: {
        qrCode: data.badgeQrCode,
        tenantId: data.tenantId,
        status: 'active',
      },
      include: { employee: true },
    });

    if (!badge) {
      throw new BadRequestException('Invalid or inactive employee badge');
    }

    // Find tool by barcode or QR code
    const tool = await this.prisma.inventoryItem.findFirst({
      where: {
        OR: [
          { barcode: data.toolBarcode, tenantId: data.tenantId },
          { qrCode: data.toolBarcode, tenantId: data.tenantId },
        ],
      },
    });

    if (!tool) {
      throw new BadRequestException('Tool not found');
    }

    // Get current location
    const currentAssignment = await this.prisma.inventoryAssignment.findFirst({
      where: { itemId: tool.id },
    });

    // Create checkout record
    const checkout = await this.prisma.toolCheckout.create({
      data: {
        toolId: tool.id,
        badgeId: badge.id,
        checkedOutAt: new Date(),
        expectedReturnAt: data.expectedReturnAt,
        jobsite: data.jobsite,
        notes: data.notes,
        checkoutLocationId: currentAssignment?.locationId,
        tenantId: data.tenantId,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        action: 'checkout',
        entity: 'tool_crib',
        entityId: checkout.id,
        userId: badge.employeeId,
        changes: {
          tool: tool.name,
          employee: badge.employee.firstName + ' ' + badge.employee.lastName,
          checkedOutAt: new Date().toISOString(),
          jobsite: data.jobsite,
        },
      },
    });

    return {
      success: true,
      message: `${badge.employee.firstName} took ${tool.name} at ${new Date().toLocaleTimeString()}`,
      checkout,
    };
  }

  /**
   * Check in a tool
   * Logs condition (good, damaged, missing, etc)
   */
  async checkinTool(data: {
    checkoutId: string;
    returnCondition: string; // "good", "damaged", "needs-repair", "missing"
    tenantId: string;
    returnLocationId?: string;
    notes?: string;
  }) {
    const checkout = await this.prisma.toolCheckout.findFirst({
      where: {
        id: data.checkoutId,
        tenantId: data.tenantId,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
    });

    if (!checkout) {
      throw new NotFoundException('Checkout record not found');
    }

    if (checkout.returnedAt) {
      throw new BadRequestException('Tool already returned');
    }

    // Update checkout record
    const updated = await this.prisma.toolCheckout.update({
      where: { id: data.checkoutId },
      data: {
        returnedAt: new Date(),
        returnedCondition: data.returnCondition,
        returnLocationId: data.returnLocationId,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
    });

    // If tool was damaged or missing, create alert
    if (['damaged', 'needs-repair', 'missing'].includes(data.returnCondition)) {
      await this.prisma.auditLog.create({
        data: {
          action: 'issue',
          entity: 'tool_crib',
          entityId: updated.id,
          userId: checkout.badge.employeeId,
          changes: {
            tool: checkout.tool.name,
            condition: data.returnCondition,
            notes: data.notes,
            reportedBy: checkout.badge.employee.firstName + ' ' + checkout.badge.employee.lastName,
          },
        },
      });
    }

    // Create audit log for return
    await this.prisma.auditLog.create({
      data: {
        action: 'checkin',
        entity: 'tool_crib',
        entityId: updated.id,
        userId: checkout.badge.employeeId,
        changes: {
          tool: checkout.tool.name,
          employee: checkout.badge.employee.firstName + ' ' + checkout.badge.employee.lastName,
          returnedAt: new Date().toISOString(),
          condition: data.returnCondition,
        },
      },
    });

    return {
      success: true,
      message: `${checkout.tool.name} returned by ${checkout.badge.employee.firstName} - Condition: ${data.returnCondition}`,
      checkout: updated,
    };
  }

  /**
   * Get active checkouts (tools currently out)
   */
  async getActiveCheckouts(tenantId: string, filters?: {
    jobsite?: string;
    toolId?: string;
    employeeId?: string;
  }) {
    return this.prisma.toolCheckout.findMany({
      where: {
        tenantId,
        returnedAt: null,
        ...(filters?.jobsite && { jobsite: filters.jobsite }),
        ...(filters?.toolId && { toolId: filters.toolId }),
        ...(filters?.employeeId && { badge: { employeeId: filters.employeeId } }),
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
        checkoutLocation: true,
        returnLocation: true,
      },
      orderBy: { checkedOutAt: 'desc' },
    });
  }

  /**
   * Get checkout history for a tool
   */
  async getToolHistory(toolId: string, tenantId: string, limit = 50) {
    return this.prisma.toolCheckout.findMany({
      where: {
        toolId,
        tenantId,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
        checkoutLocation: true,
        returnLocation: true,
      },
      orderBy: { checkedOutAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get checkout history for an employee
   */
  async getEmployeeCheckoutHistory(employeeId: string, tenantId: string, limit = 50) {
    return this.prisma.toolCheckout.findMany({
      where: {
        badge: { employeeId },
        tenantId,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
        checkoutLocation: true,
        returnLocation: true,
      },
      orderBy: { checkedOutAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get tools currently at a jobsite
   */
  async getToolsAtJobsite(jobsite: string, tenantId: string) {
    return this.prisma.toolCheckout.findMany({
      where: {
        jobsite,
        tenantId,
        returnedAt: null,
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
      orderBy: { checkedOutAt: 'asc' },
    });
  }

  /**
   * Get tools with issues (damaged, missing, needs repair)
   */
  async getToolIssues(tenantId: string) {
    return this.prisma.toolCheckout.findMany({
      where: {
        tenantId,
        returnedCondition: {
          in: ['damaged', 'needs-repair', 'missing'],
        },
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
      orderBy: { returnedAt: 'desc' },
    });
  }

  /**
   * Generate audit trail report
   */
  async getAuditTrail(tenantId: string, filters?: {
    startDate?: Date;
    endDate?: Date;
    toolId?: string;
    employeeId?: string;
    type?: string; // checkout, checkin, issue
  }) {
    const auditLogs = await this.prisma.auditLog.findMany({
      where: {
        entity: 'tool_crib',
        ...(filters?.startDate && {
          createdAt: { gte: filters.startDate },
        }),
        ...(filters?.endDate && {
          createdAt: { lte: filters.endDate },
        }),
        ...(filters?.employeeId && {
          userId: filters.employeeId,
        }),
        ...(filters?.type && {
          action: filters.type,
        }),
      },
      include: {
        user: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return auditLogs;
  }

  /**
   * Get tool usage statistics
   */
  async getToolUsageStats(tenantId: string, toolId?: string) {
    const checkouts = await this.prisma.toolCheckout.findMany({
      where: {
        tenantId,
        ...(toolId && { toolId }),
      },
      include: {
        tool: true,
        badge: { include: { employee: true } },
      },
    });

    const stats = {
      totalCheckouts: checkouts.length,
      activeCheckouts: checkouts.filter((c) => !c.returnedAt).length,
      completedCheckouts: checkouts.filter((c) => c.returnedAt).length,
      damageHistory: checkouts.filter((c) => c.returnedCondition === 'damaged').length,
      missingTools: checkouts.filter((c) => c.returnedCondition === 'missing').length,
      averageCheckoutDuration: this.calculateAverageDuration(checkouts),
      topUsers: this.getTopUsers(checkouts),
      toolsByJobsite: this.groupByJobsite(checkouts),
    };

    return stats;
  }

  private calculateAverageDuration(checkouts: any[]): string {
    const completedCheckouts = checkouts.filter((c) => c.returnedAt && c.checkedOutAt);
    if (completedCheckouts.length === 0) return '0h';

    const totalMs = completedCheckouts.reduce((sum, c) => {
      return sum + (new Date(c.returnedAt).getTime() - new Date(c.checkedOutAt).getTime());
    }, 0);

    const hours = Math.round(totalMs / (1000 * 60 * 60));
    return `${hours}h`;
  }

  private getTopUsers(checkouts: any[]) {
    const userMap = new Map<string, number>();
    checkouts.forEach((c) => {
      const name = `${c.badge.employee.firstName} ${c.badge.employee.lastName}`;
      userMap.set(name, (userMap.get(name) || 0) + 1);
    });

    return Array.from(userMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }

  private groupByJobsite(checkouts: any[]) {
    const jobsiteMap = new Map<string, number>();
    checkouts.forEach((c) => {
      if (c.jobsite) {
        jobsiteMap.set(c.jobsite, (jobsiteMap.get(c.jobsite) || 0) + 1);
      }
    });

    return Array.from(jobsiteMap.entries()).map(([jobsite, count]) => ({ jobsite, count }));
  }
}
