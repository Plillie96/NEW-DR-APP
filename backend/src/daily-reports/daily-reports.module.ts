import { Module } from '@nestjs/common';
import { DailyReportsController } from './daily-reports.controller';
import { DailyReportsService } from './daily-reports.service';
import { WeatherService } from './weather.service';
import { PdfService } from './pdf.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DailyReportsController],
  providers: [DailyReportsService, WeatherService, PdfService],
  exports: [DailyReportsService],
})
export class DailyReportsModule {}
