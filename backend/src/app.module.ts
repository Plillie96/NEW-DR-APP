import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TenantsModule } from './tenants/tenants.module';
import { ProjectsModule } from './projects/projects.module';
import { DailyReportsModule } from './daily-reports/daily-reports.module';
import { TimeEntriesModule } from './time-entries/time-entries.module';
import { InventoryModule } from './inventory/inventory.module';
import { EquipmentModule } from './equipment/equipment.module';
import { SafetyModule } from './safety/safety.module';
import { DocumentsModule } from './documents/documents.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ToolCribModule } from './tool-crib/tool-crib.module';
import { IncidentsModule } from './incidents/incidents.module';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    TenantsModule,
    ProjectsModule,
    DailyReportsModule,
    TimeEntriesModule,
    InventoryModule,
    EquipmentModule,
    SafetyModule,
    DocumentsModule,
    AnalyticsModule,
    ToolCribModule,
    IncidentsModule,
  ],
})
export class AppModule {}
