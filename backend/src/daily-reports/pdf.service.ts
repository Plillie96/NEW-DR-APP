import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { Readable } from 'stream';

@Injectable()
export class PdfService {
  async generateDailyReportPdf(report: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .fontSize(20)
        .fillColor('#EA580C') // Orange-600
        .text('Daily Report', { align: 'center' })
        .moveDown();

      // Report Date
      doc
        .fontSize(12)
        .fillColor('#000000')
        .text(`Date: ${new Date(report.date).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}`)
        .moveDown(0.5);

      // Project Name
      if (report.project?.name) {
        doc
          .text(`Project: ${report.project.name}`)
          .moveDown(0.5);
      }

      // Weather Information
      if (report.weather) {
        doc
          .text(`Weather: ${report.weather} - ${report.temperature}°F`)
          .moveDown(0.5);
      }

      // Status
      doc
        .text(`Status: ${report.status || 'draft'}`)
        .moveDown(1);

      // Summary/Notes
      if (report.summary) {
        doc
          .fontSize(14)
          .fillColor('#EA580C')
          .text('Summary', { underline: true })
          .moveDown(0.5)
          .fontSize(11)
          .fillColor('#000000')
          .text(report.summary)
          .moveDown(1);
      }

      // Sections (Manpower, Equipment, etc.)
      if (report.sections && report.sections.length > 0) {
        const sortedSections = report.sections.sort((a: any, b: any) => a.order - b.order);
        
        sortedSections.forEach((section: any) => {
          doc
            .fontSize(14)
            .fillColor('#EA580C')
            .text(section.title, { underline: true })
            .moveDown(0.5)
            .fontSize(11)
            .fillColor('#000000')
            .text(section.content)
            .moveDown(1);
        });
      }

      // Media
      if (report.media && report.media.length > 0) {
        doc
          .fontSize(14)
          .fillColor('#EA580C')
          .text('Attached Media', { underline: true })
          .moveDown(0.5)
          .fontSize(11)
          .fillColor('#000000');
        
        report.media.forEach((media: any, index: number) => {
          doc.text(`${index + 1}. ${media.type}: ${media.caption || media.url}`);
        });
        doc.moveDown(1);
      }

      // Signature
      if (report.signedOffAt && report.signOffBy) {
        doc
          .moveDown(2)
          .fontSize(11)
          .text(`Signed off by: ${report.signOffBy}`)
          .text(`Signed at: ${new Date(report.signedOffAt).toLocaleString()}`);
      }

      // Footer
      doc
        .fontSize(8)
        .fillColor('#666666')
        .text(
          `Generated on ${new Date().toLocaleString()} | FieldOps Platform`,
          50,
          doc.page.height - 50,
          { align: 'center' }
        );

      doc.end();
    });
  }
}
