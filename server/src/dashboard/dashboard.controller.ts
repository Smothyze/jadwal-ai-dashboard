import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /** PRD: GET /dashboard/summary?businessId= */
  @Get('summary')
  getSummary(@Query('businessId') businessId: string) {
    return this.dashboardService.getSummary(businessId);
  }

  @Get('activity')
  getRecentActivity(
    @Query('businessId') businessId: string,
    @Query('limit') limit?: string,
  ) {
    return this.dashboardService.getRecentActivity(businessId, limit ? parseInt(limit, 10) : 10);
  }

  @Get('approvals')
  getApprovalLog(@Query('businessId') businessId: string) {
    return this.dashboardService.getApprovalLog(businessId);
  }
}
