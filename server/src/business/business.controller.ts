import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';

import { BusinessService } from './business.service';

@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post()
  create(@Body() body: { name: string; timezone?: string; maxHoursPerDay?: number; minStaffPerShift?: number }) {
    return this.businessService.create(body);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.businessService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; timezone?: string; maxHoursPerDay?: number; minStaffPerShift?: number; reminderHours?: number },
  ) {
    return this.businessService.update(id, body);
  }
}
