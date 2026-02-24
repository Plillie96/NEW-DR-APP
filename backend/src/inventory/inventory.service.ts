import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async createItem(data: any, tenantId: string) {
    return this.prisma.inventoryItem.create({
      data: { ...data, tenantId },
    });
  }

  async findAllItems(tenantId: string) {
    return this.prisma.inventoryItem.findMany({
      where: { tenantId },
      include: { assignments: true, media: true },
    });
  }

  async findItemById(id: string, tenantId: string) {
    return this.prisma.inventoryItem.findFirst({
      where: { id, tenantId },
      include: { assignments: true, movements: true, media: true },
    });
  }

  async findItemByCode(code: string, tenantId: string) {
    if (!code) return null;
    return this.prisma.inventoryItem.findFirst({
      where: {
        tenantId,
        OR: [{ sku: code }, { barcode: code }, { qrCode: code }],
      },
      include: { assignments: true, media: true },
    });
  }

  async updateItem(id: string, data: any) {
    return this.prisma.inventoryItem.update({
      where: { id },
      data,
    });
  }

  async deleteItem(id: string) {
    return this.prisma.inventoryItem.delete({
      where: { id },
    });
  }

  async logMovement(data: any, tenantId: string) {
    const quantity = Math.abs(Number(data.quantity) || 1);
    const movementType = data.type || 'adjustment';

    const item = data.itemId
      ? await this.prisma.inventoryItem.findFirst({
          where: { id: data.itemId, tenantId },
        })
      : await this.findItemByCode(data.code, tenantId);

    if (!item) {
      throw new Error('Inventory item not found for movement');
    }

    const fromLocation = data.fromLocationName
      ? await this.getOrCreateLocation(tenantId, data.fromLocationName)
      : null;

    const toLocation = data.toLocationName
      ? await this.getOrCreateLocation(tenantId, data.toLocationName)
      : null;

    return this.prisma.$transaction(async (tx) => {
      if (fromLocation) {
        await this.updateAssignmentQuantity(tx, item.id, fromLocation.id, data.projectId, -quantity);
      }

      if (toLocation) {
        await this.updateAssignmentQuantity(tx, item.id, toLocation.id, data.projectId, quantity);
      }

      return tx.inventoryMovement.create({
        data: {
          itemId: item.id,
          fromLocationId: fromLocation?.id,
          toLocationId: toLocation?.id,
          quantity,
          type: movementType,
          notes: data.notes,
        },
      });
    });
  }

  private async getOrCreateLocation(tenantId: string, name: string) {
    const existing = await this.prisma.location.findFirst({
      where: { tenantId, name },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.location.create({
      data: { tenantId, name, type: 'jobsite' },
    });
  }

  private async updateAssignmentQuantity(
    tx: any,
    itemId: string,
    locationId: string,
    projectId: string | null | undefined,
    delta: number,
  ) {
    const key = {
      itemId,
      locationId,
      projectId: projectId ?? null,
    };

    const existing = await tx.inventoryAssignment.findUnique({
      where: { itemId_locationId_projectId: key },
    });

    if (!existing) {
      if (delta < 0) {
        throw new Error('Insufficient quantity at source location');
      }
      return tx.inventoryAssignment.create({
        data: { ...key, quantity: delta },
      });
    }

    const nextQuantity = existing.quantity + delta;
    if (nextQuantity < 0) {
      throw new Error('Insufficient quantity at source location');
    }

    return tx.inventoryAssignment.update({
      where: { itemId_locationId_projectId: key },
      data: { quantity: nextQuantity, lastUpdated: new Date() },
    });
  }
}
