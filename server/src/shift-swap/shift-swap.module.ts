import { Module } from '@nestjs/common';
import { ShiftSwapController } from './shift-swap.controller';
import { ShiftSwapService } from './shift-swap.service';

@Module({
  controllers: [ShiftSwapController],
  providers: [ShiftSwapService],
  exports: [ShiftSwapService],
})
export class ShiftSwapModule {}
