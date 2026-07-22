import { Controller, Post, Patch, Get, Body, Param, Query } from '@nestjs/common';
import { SchedulingService } from './scheduling.service';

@Controller('schedule')
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  /** PRD: POST /schedule/generate */
  @Post('generate')
  generate(@Body() body: { businessId: string; weekStartDate: string }) {
    return this.schedulingService.generateDraft(body.businessId, body.weekStartDate);
  }

  /** PRD: PATCH /schedule/:id/edit */
  @Patch(':id/edit')
  edit(
    @Param('id') id: string,
    @Body() body: { employeeId?: string; startTime?: string; endTime?: string },
  ) {
    return this.schedulingService.editShift(id, body);
  }

  /** PRD: POST /schedule/:id/publish — we use weekStartDate approach */
  @Post('publish')
  publish(@Body() body: { businessId: string; weekStartDate: string }) {
    return this.schedulingService.publish(body.businessId, body.weekStartDate);
  }

  @Get()
  getWeekSchedule(
    @Query('businessId') businessId: string,
    @Query('weekStartDate') weekStartDate: string,
  ) {
    return this.schedulingService.getWeekSchedule(businessId, weekStartDate);
  }

  @Get('employee/:employeeId')
  getEmployeeSchedule(
    @Param('employeeId') employeeId: string,
    @Query('weekStartDate') weekStartDate: string,
  ) {
    return this.schedulingService.getEmployeeSchedule(employeeId, weekStartDate);
  }
}
