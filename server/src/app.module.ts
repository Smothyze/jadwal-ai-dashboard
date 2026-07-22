import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaModule } from './common/prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
import { BusinessModule } from './business/business.module';
import { EmployeeModule } from './employee/employee.module';
import { SchedulingModule } from './scheduling/scheduling.module';
import { LeaveRequestModule } from './leave-request/leave-request.module';
import { ShiftSwapModule } from './shift-swap/shift-swap.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { IntentModule } from './intent/intent.module';
import { NotificationModule } from './notification/notification.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    // Config — loads .env
    ConfigModule.forRoot({ isGlobal: true }),

    // Cron jobs (H-1 reminder, 24h owner reminder)
    ScheduleModule.forRoot(),

    // Infrastructure
    PrismaModule,
    RedisModule,

    // Domain modules
    BusinessModule,
    EmployeeModule,
    SchedulingModule,
    LeaveRequestModule,
    ShiftSwapModule,
    WhatsappModule,
    IntentModule,
    NotificationModule,
    DashboardModule,
  ],
})
export class AppModule {}
