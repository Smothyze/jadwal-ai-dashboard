import { Global, Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { ReminderCronService } from './reminder.cron';

@Global()
@Module({
  providers: [NotificationService, ReminderCronService],
  exports: [NotificationService, ReminderCronService],
})
export class NotificationModule {}
