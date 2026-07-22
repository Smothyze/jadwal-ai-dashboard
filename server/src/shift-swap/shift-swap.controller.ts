import { Controller, Post, Patch, Get, Body, Param, Query } from '@nestjs/common';
import { ShiftSwapService } from './shift-swap.service';

@Controller('shift-swap')
export class ShiftSwapController {
  constructor(private readonly shiftSwapService: ShiftSwapService) {}

  /** PRD: POST /shift-swap */
  @Post()
  create(
    @Body() body: { shiftId: string; requestingEmployeeId: string; targetEmployeeId: string; businessId: string },
  ) {
    return this.shiftSwapService.create(body);
  }

  @Get()
  findByBusiness(@Query('businessId') businessId: string) {
    return this.shiftSwapService.findByBusiness(businessId);
  }

  @Get('pending')
  findPending(@Query('businessId') businessId: string) {
    return this.shiftSwapService.findPending(businessId);
  }

  /** PRD: PATCH /shift-swap/:id/decide */
  @Patch(':id/decide')
  decide(
    @Param('id') id: string,
    @Body() body: { decision: 'approved' | 'rejected'; decidedBy?: string },
  ) {
    const status = body.decision === 'approved' ? 'APPROVED' as const : 'REJECTED' as const;
    return this.shiftSwapService.decide(id, status, body.decidedBy ?? 'Owner');
  }
}
