import { Injectable } from '@nestjs/common';
import QRCode from 'qrcode';

/**
 * Service to generate QR codes for various resources
 */
@Injectable()
export class QRCodeService {
  /**
   * Generate QR code as PNG image
   * @param data - The data to encode (e.g., "QR-INVENTORY-12345")
   * @param size - Size of QR code in pixels (default: 200)
   * @returns Base64 encoded PNG image
   */
  async generateQRCodeDataURL(data: string, size: number = 200): Promise<string> {
    try {
      const qrCode = await QRCode.toDataURL(data, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      return qrCode;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to generate QR code: ${message}`);
    }
  }

  /**
   * Generate QR code as PNG buffer
   * @param data - The data to encode
   * @param size - Size of QR code in pixels
   * @returns Buffer containing PNG image
   */
  async generateQRCodeBuffer(data: string, size: number = 200): Promise<Buffer> {
    try {
      const buffer = await QRCode.toBuffer(data, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      return buffer;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to generate QR code: ${message}`);
    }
  }

  /**
   * Generate QR code as SVG string
   * @param data - The data to encode
   * @param size - Size of QR code in pixels
   * @returns SVG string
   */
  async generateQRCodeSVG(data: string, size: number = 200): Promise<string> {
    try {
      const svg = await QRCode.toString(data, {
        width: size,
        margin: 2,
        type: 'svg',
      });
      return svg;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to generate QR code: ${message}`);
    }
  }

  /**
   * Generate QR code string for a resource
   * Format: QR-{TYPE}-{ID}
   */
  generateQRCodeString(type: string, id: string): string {
    return `QR-${type.toUpperCase()}-${id}`;
  }

  /**
   * Generate QR codes for inventory items
   */
  async generateInventoryQRCode(itemId: string, size?: number): Promise<string> {
    const qrData = this.generateQRCodeString('INVENTORY', itemId);
    return this.generateQRCodeDataURL(qrData, size);
  }

  /**
   * Generate QR codes for equipment
   */
  async generateEquipmentQRCode(equipmentId: string, size?: number): Promise<string> {
    const qrData = this.generateQRCodeString('EQUIPMENT', equipmentId);
    return this.generateQRCodeDataURL(qrData, size);
  }

  /**
   * Generate QR codes for employee badges
   */
  async generateBadgeQRCode(badgeNumber: string, size?: number): Promise<string> {
    const qrData = this.generateQRCodeString('BADGE', badgeNumber);
    return this.generateQRCodeDataURL(qrData, size);
  }

  /**
   * Generate QR codes for tools
   */
  async generateToolQRCode(toolId: string, size?: number): Promise<string> {
    const qrData = this.generateQRCodeString('TOOL', toolId);
    return this.generateQRCodeDataURL(qrData, size);
  }
}
