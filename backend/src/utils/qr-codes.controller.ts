import { Controller, Get, Param, UseGuards, Response } from '@nestjs/common';
import { Response as ExpressResponse } from 'express';
import { QRCodeService } from './qr-code.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('qr-codes')
@Controller('qr-codes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class QRCodesController {
  constructor(private qrCodeService: QRCodeService) {}

  /**
   * Generate QR code for an inventory item
   */
  @Get('inventory/:itemId')
  async generateInventoryQRCode(
    @Param('itemId') itemId: string,
    @Response() res: ExpressResponse,
  ) {
    const qrCode = await this.qrCodeService.generateQRCodeBuffer(
      this.qrCodeService.generateQRCodeString('INVENTORY', itemId),
      400,
    );
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCode);
  }

  /**
   * Generate QR code for equipment
   */
  @Get('equipment/:equipmentId')
  async generateEquipmentQRCode(
    @Param('equipmentId') equipmentId: string,
    @Response() res: ExpressResponse,
  ) {
    const qrCode = await this.qrCodeService.generateQRCodeBuffer(
      this.qrCodeService.generateQRCodeString('EQUIPMENT', equipmentId),
      400,
    );
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCode);
  }

  /**
   * Generate QR code for employee badge
   */
  @Get('badge/:badgeId')
  async generateBadgeQRCode(
    @Param('badgeId') badgeId: string,
    @Response() res: ExpressResponse,
  ) {
    const qrCode = await this.qrCodeService.generateQRCodeBuffer(
      this.qrCodeService.generateQRCodeString('BADGE', badgeId),
      400,
    );
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCode);
  }

  /**
   * Generate QR code for tool
   */
  @Get('tool/:toolId')
  async generateToolQRCode(
    @Param('toolId') toolId: string,
    @Response() res: ExpressResponse,
  ) {
    const qrCode = await this.qrCodeService.generateQRCodeBuffer(
      this.qrCodeService.generateQRCodeString('TOOL', toolId),
      400,
    );
    res.setHeader('Content-Type', 'image/png');
    res.send(qrCode);
  }

  /**
   * Generate QR code as SVG (for embedding)
   */
  @Get('svg/:type/:id')
  async generateSVGQRCode(
    @Param('type') type: string,
    @Param('id') id: string,
  ) {
    const svg = await this.qrCodeService.generateQRCodeSVG(
      this.qrCodeService.generateQRCodeString(type, id),
      300,
    );
    return { svg };
  }

  /**
   * Generate QR code as data URL (for display in web)
   */
  @Get('dataurl/:type/:id')
  async generateDataURLQRCode(
    @Param('type') type: string,
    @Param('id') id: string,
  ) {
    const dataUrl = await this.qrCodeService.generateQRCodeDataURL(
      this.qrCodeService.generateQRCodeString(type, id),
      300,
    );
    return { qrCode: dataUrl };
  }
}
