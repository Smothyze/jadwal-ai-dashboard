import { Controller, Post, Patch, Get, Body, Param, Query } from '@nestjs/common';
import { LeaveRequestService } from './leave-request.service';

@Controller('leave-request')
export class LeaveRequestController {
  constructor(private readonly leaveRequestService: LeaveRequestService) {}

  /** PRD: POST /leave-request */
  @Post()
  create(@Body() body: { employeeId: string; businessId: string; date: string; reason: string }) {
    return this.leaveRequestService.create(body);
  }

  @Get()
  findByBusiness(@Query('businessId') businessId: string) {
    return this.leaveRequestService.findByBusiness(businessId);
  }

  @Get('pending')
  findPending(@Query('businessId') businessId: string) {
    return this.leaveRequestService.findPending(businessId);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.leaveRequestService.findById(id);
  }

  /** PRD: PATCH /leave-request/:id/decide */
  @Patch(':id/decide')
  decide(
    @Param('id') id: string,
    @Body() body: { decision: 'approved' | 'rejected'; decidedBy?: string },
  ) {
    const status = body.decision === 'approved' ? 'APPROVED' as const : 'REJECTED' as const;
    return this.leaveRequestService.decide(id, status, body.decidedBy ?? 'Owner');
  }
}
