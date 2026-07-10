import { Module } from '@nestjs/common';
import { DewormingController } from './deworming.controller';
import { DewormingService } from './deworming.service';

@Module({
  controllers: [DewormingController],
  providers: [DewormingService],
  exports: [DewormingService],
})
export class DewormingModule {}
