import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConsumablesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Decrement consumable quantity when scanned out
   */
  async decrementConsumable(data: {
    itemId: string;
    quantity: number;
    locationId: string;
    tenantId: string;
    jobsite?: string;
    notes?: string;
  }) {
    // Get current assignment
    const assignment = await this.prisma.inventoryAssignment.findUnique({
      where: {
        itemId_locationId_projectId: {
          itemId: data.itemId,
          locationId: data.locationId,
          projectId: null as any,
        },
      },
      include: { item: true, location: true },
    });

    if (!assignment) {
      throw new NotFoundException('Item not found at location');
    }

    if (assignment.quantity < data.quantity) {
      throw new NotFoundException(`Insufficient quantity. Available: ${assignment.quantity}`);
    }

    // Update assignment
    const updated = await this.prisma.inventoryAssignment.update({
      where: {
        itemId_locationId_projectId: {
          itemId: data.itemId,
          locationId: data.locationId,
          projectId: null as any,
        },
      },
      data: {
        quantity: assignment.quantity - data.quantity,
      },
      include: { item: true, location: true },
    });

    // Log the movement
    await this.prisma.inventoryMovement.create({
      data: {
        itemId: data.itemId,
        fromLocationId: data.locationId,
        quantity: data.quantity,
        type: 'consumable-checkout',
        notes: data.notes,
        createdAt: new Date(),
      },
    });

    // Check if we should create a stock alert
    const item = assignment.item;
    if (
      item.lowStockThreshold &&
      updated.quantity <= item.lowStockThreshold
    ) {
      await this.createStockAlert({
        itemId: data.itemId,
        currentQty: updated.quantity,
        threshold: item.lowStockThreshold,
        tenantId: data.tenantId,
      });
    }

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        action: 'consumable-checkout',
        entity: 'consumable',
        entityId: data.itemId,
        itemId: data.itemId,
        changes: {
          item: item.name,
          quantityUsed: data.quantity,
          remainingQuantity: updated.quantity,
          location: updated.location.name,
          jobsite: data.jobsite,
          notes: data.notes,
        } as any,
      },
    });

    return {
      success: true,
      message: `${data.quantity} ${item.unit || 'units'} of ${item.name} checked out`,
      remaining: updated.quantity,
      item: updated.item,
    };
  }

  /**
   * Add stock to consumable
   */
  async addStock(data: {
    itemId: string;
    quantity: number;
    locationId: string;
    tenantId: string;
    notes?: string;
  }) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { id: data.itemId },
    });

    if (!item) {
      throw new NotFoundException('Item not found');
    }

    // Get or create assignment
    let assignment = await this.prisma.inventoryAssignment.findUnique({
      where: {
        itemId_locationId_projectId: {
          itemId: data.itemId,
          locationId: data.locationId,
          projectId: null as any,
        },
      },
    });

    if (!assignment) {
      assignment = await this.prisma.inventoryAssignment.create({
        data: {
          itemId: data.itemId,
          locationId: data.locationId,
          quantity: data.quantity,
          projectId: null,
        },
      });
    } else {
      assignment = await this.prisma.inventoryAssignment.update({
        where: {
          itemId_locationId_projectId: {
            itemId: data.itemId,
            locationId: data.locationId,
            projectId: null as any,
          },
        },
        data: {
          quantity: assignment.quantity + data.quantity,
        },
      });
    }

    // Log movement
    await this.prisma.inventoryMovement.create({
      data: {
        itemId: data.itemId,
        toLocationId: data.locationId,
        quantity: data.quantity,
        type: 'consumable-restock',
        notes: data.notes,
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        action: 'consumable-restock',
        entity: 'consumable',
        entityId: data.itemId,
        itemId: data.itemId,
        changes: {
          item: item.name,
          quantityAdded: data.quantity,
          newTotal: assignment.quantity,
          notes: data.notes,
        } as any,
      },
    });

    // Acknowledge any related alerts
    await this.prisma.stockAlert.updateMany({
      where: {
        itemId: data.itemId,
        status: 'active',
      },
      data: {
        status: 'resolved',
      },
    });

    return {
      success: true,
      message: `${data.quantity} ${item.unit || 'units'} of ${item.name} added to stock`,
      newTotal: assignment.quantity,
    };
  }

  /**
   * Get all consumables with low stock
   */
  async getLowStockItems(tenantId: string) {
    const items = await this.prisma.inventoryItem.findMany({
      where: {
        tenantId,
        type: 'consumable',
      },
      include: {
        assignments: {
          include: { location: true },
        },
      },
    });

    return items
      .filter((item) => {
        if (!item.lowStockThreshold) return false;
        const totalQty = item.assignments.reduce((sum, a) => sum + a.quantity, 0);
        return totalQty <= item.lowStockThreshold;
      })
      .map((item) => ({
        ...item,
        totalQuantity: item.assignments.reduce((sum, a) => sum + a.quantity, 0),
      }));
  }

  /**
   * Get consumables by location
   */
  async getConsumablesByLocation(locationId: string, tenantId: string) {
    return this.prisma.inventoryAssignment.findMany({
      where: {
        locationId,
        item: {
          type: 'consumable',
          tenantId,
        },
      },
      include: {
        item: true,
        location: true,
      },
      orderBy: { item: { name: 'asc' } },
    });
  }

  /**
   * Get job-costing report for consumables
   */
  async getJobCostingReport(data: {
    projectId: string;
    tenantId: string;
    startDate?: Date;
    endDate?: Date;
  }) {
    const movements = await this.prisma.inventoryMovement.findMany({
      where: {
        type: 'consumable-checkout',
        item: { tenantId: data.tenantId },
        createdAt: {
          gte: data.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          lte: data.endDate || new Date(),
        },
      },
      include: {
        item: true,
        fromLocation: true,
      },
    });

    // Group by item and calculate costs
    const itemCosts = new Map<string, { name: string; unit: string; quantityUsed: number; unitPrice?: number; totalCost?: number }>();

    movements.forEach((m) => {
      const key = m.itemId;
      if (!itemCosts.has(key)) {
        itemCosts.set(key, {
          name: m.item.name,
          unit: m.item.unit || 'units',
          quantityUsed: 0,
        });
      }
      const prev = itemCosts.get(key)!;
      prev.quantityUsed += m.quantity;
    });

    return {
      projectId: data.projectId,
      period: {
        startDate: data.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: data.endDate || new Date(),
      },
      consumables: Array.from(itemCosts.values()),
      totalMovements: movements.length,
    };
  }

  /**
   * Create stock alert
   */
  private async createStockAlert(data: {
    itemId: string;
    currentQty: number;
    threshold: number;
    tenantId: string;
  }) {
    // Check if alert already exists
    const existing = await this.prisma.stockAlert.findFirst({
      where: {
        itemId: data.itemId,
        status: 'active',
      },
    });

    if (existing) return; // Alert already exists

    return this.prisma.stockAlert.create({
      data: {
        itemId: data.itemId,
        alertType: 'low-stock',
        threshold: data.threshold,
        currentQty: data.currentQty,
        status: 'active',
      },
    });
  }

  /**
   * Get stock alerts
   */
  async getStockAlerts(tenantId: string, status = 'active') {
    return this.prisma.stockAlert.findMany({
      where: {
        status,
        item: { tenantId },
      },
      include: {
        item: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Acknowledge alert
   */
  async acknowledgeAlert(alertId: string) {
    return this.prisma.stockAlert.update({
      where: { id: alertId },
      data: {
        status: 'acknowledged',
        acknowledgedAt: new Date(),
      },
    });
  }
}
