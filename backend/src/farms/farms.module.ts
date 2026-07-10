import { Module } from '@nestjs/common';
import { FarmsController } from './farms.controller';
import { ShedsController } from './sheds.controller';
import { PensController } from './pens.controller';
import { FarmsService } from './farms.service';

@Module({
  controllers: [FarmsController, ShedsController, PensController],
  providers: [FarmsService],
  exports: [FarmsService],
})
export class FarmsModule {}
