import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  UseInterceptors,
  UploadedFiles,
  Query,
  Res,
} from '@nestjs/common';
import { Request as ExpressRequest, Response } from 'express';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { DailyReportsService } from './daily-reports.service';
import { WeatherService } from './weather.service';
import { PdfService } from './pdf.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('daily-reports')
@Controller('daily-reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DailyReportsController {
  constructor(
    private dailyReportsService: DailyReportsService,
    private weatherService: WeatherService,
    private pdfService: PdfService,
  ) {}

  @Post()
  async create(@Body() data: any, @Request() req: ExpressRequest) {
    return this.dailyReportsService.create(data, (req as any).user.tenantId, (req as any).user.sub);
  }

  @Get('project/:projectId')
  async getByProject(@Param('projectId') projectId: string, @Request() req: ExpressRequest) {
    return this.dailyReportsService.findAll(projectId, (req as any).user.tenantId);
  }

  @Get(':id')
  async getById(@Param('id') id: string, @Request() req: ExpressRequest) {
    return this.dailyReportsService.findById(id, (req as any).user.tenantId);
  }

  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: string, @Request() req: ExpressRequest, @Res() res: Response) {
    const report = await this.dailyReportsService.findById(id, (req as any).user.tenantId);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const pdfBuffer = await this.pdfService.generateDailyReportPdf(report);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=daily-report-${report.date}.pdf`,
      'Content-Length': pdfBuffer.length,
    });
    
    res.send(pdfBuffer);
  }

  @Get('weather/fetch')
  async fetchWeather(@Query('lat') lat: string, @Query('lon') lon: string) {
    return this.weatherService.getWeather(parseFloat(lat), parseFloat(lon));
  }

  @Get('weather/by-zip')
  async fetchWeatherByZip(@Query('zip') zip: string, @Query('country') country?: string) {
    return this.weatherService.getWeatherByZip(zip, country);
  }

  @Post(':id/media')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads/daily-reports',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|mp4|mov|avi)$/)) {
          return callback(new Error('Only image and video files are allowed'), false);
        }
        callback(null, true);
      },
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    }),
  )
  async uploadMedia(
    @Param('id') reportId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() body: any,
  ) {
    return this.dailyReportsService.addMedia(reportId, files, body.captions);
  }

  @Post(':id/sign-off')
  async signOff(@Param('id') id: string, @Body() data: any, @Request() req: ExpressRequest) {
    return this.dailyReportsService.signOff(id, data.signOffBy, data.signatureData);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.dailyReportsService.update(id, data);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.dailyReportsService.delete(id);
  }
}
