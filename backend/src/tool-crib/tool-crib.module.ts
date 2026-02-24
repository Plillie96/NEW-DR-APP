import { Module } from '@nestjs/common';
import { ToolCribService } from './tool-crib.service';
import { ToolCribController } from './tool-crib.controller';
import { ConsumablesService } from './consumables.service';
import { ConsumablesController } from './consumables.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ToolCribService, ConsumablesService],
  controllers: [ToolCribController, ConsumablesController],
  exports: [ToolCribService, ConsumablesService],
})
export class ToolCribModule {}
