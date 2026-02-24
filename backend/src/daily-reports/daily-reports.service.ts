import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DailyReportsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any, tenantId: string, userId: string) {
    const { sections, ...reportData } = data;
    return this.prisma.dailyReport.create({
      data: {
        ...reportData,
        createdById: userId,
        sections: sections?.length
          ? {
              create: sections.map((section: any, index: number) => ({
                title: section.title,
                content: section.content,
                order: section.order ?? index + 1,
              })),
            }
          : undefined,
      },
      include: { sections: true, media: true },
    });
  }

  async findAll(projectId: string, tenantId: string) {
    return this.prisma.dailyReport.findMany({
      where: { projectId },
      include: { sections: true, media: true, createdBy: true, project: true },
      orderBy: { date: 'desc' },
    });
  }

  async findById(id: string, tenantId: string) {
    return this.prisma.dailyReport.findFirst({
      where: { id },
      include: { sections: true, media: true, createdBy: true, project: true },
    });
  }

  async update(id: string, data: any) {
    const { sections, ...reportData } = data;
    return this.prisma.dailyReport.update({
      where: { id },
      data: {
        ...reportData,
        sections: sections?.length
          ? {
              deleteMany: {},
              create: sections.map((section: any, index: number) => ({
                title: section.title,
                content: section.content,
                order: section.order ?? index + 1,
              })),
            }
          : undefined,
      },
      include: { sections: true, media: true },
    });
  }

  async addMedia(reportId: string, files: Express.Multer.File[], captions?: string[]) {
    const mediaItems = files.map((file, index) => ({
      url: `/uploads/daily-reports/${file.filename}`,
      type: file.mimetype.startsWith('image/') ? 'image' : 'video',
      caption: captions?.[index] || null,
      reportId,
    }));

    await this.prisma.dailyReportMedia.createMany({
      data: mediaItems,
    });

    return this.findById(reportId, ''); // Return updated report with media
  }

  async signOff(reportId: string, signOffBy: string, signatureData?: string) {
    return this.prisma.dailyReport.update({
      where: { id: reportId },
      data: {
        status: 'submitted',
        signedOffAt: new Date(),
        signOffBy,
      },
      include: { sections: true, media: true },
    });
  }

  async delete(id: string) {
    return this.prisma.dailyReport.delete({
      where: { id },
    });
  }
}
