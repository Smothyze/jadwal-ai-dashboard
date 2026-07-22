import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { EmployeeService } from './employee.service';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  create(@Body() body: { name: string; whatsappNo: string; role?: string; rate?: number; businessId: string }) {
    return this.employeeService.create(body);
  }

  @Get()
  findByBusiness(@Query('businessId') businessId: string) {
    return this.employeeService.findByBusiness(businessId);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.employeeService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; whatsappNo?: string; role?: string; rate?: number; isActive?: boolean },
  ) {
    return this.employeeService.update(id, body);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string) {
    return this.employeeService.deactivate(id);
  }
}
