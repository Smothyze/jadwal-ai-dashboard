import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { IntentModule } from '../intent/intent.module';
import { EmployeeModule } from '../employee/employee.module';
import { BusinessModule } from '../business/business.module';
import { LeaveRequestModule } from '../leave-request/leave-request.module';
import { ShiftSwapModule } from '../shift-swap/shift-swap.module';
import { SchedulingModule } from '../scheduling/scheduling.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    IntentModule,
    EmployeeModule,
    BusinessModule,
    LeaveRequestModule,
    ShiftSwapModule,
    SchedulingModule,
    NotificationModule,
  ],
  controllers: [WhatsappController],
  providers: [WhatsappService],
})
export class WhatsappModule {}
