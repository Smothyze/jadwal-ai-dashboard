import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../common/prisma/prisma.service';
import { NotificationService } from './notification.service';

@Injectable()
export class ReminderCronService {
  private readonly logger = new Logger(ReminderCronService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  /**
   * P1 Requirement: Reminder H-1 shift otomatis jam 20:00 hari sebelumnya
   * Cron runs daily at 20:00
   */
  @Cron('0 20 * * *')
  async handleH1ShiftReminder() {
    this.logger.log('⏰ Running H-1 shift reminder cron job...');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    const shiftsTomorrow = await this.prisma.shift.findMany({
      where: {
        status: 'PUBLISHED',
        date: { gte: tomorrow, lt: dayAfterTomorrow },
      },
      include: { employee: true },
    });

    for (const shift of shiftsTomorrow) {
      if (shift.employee?.whatsappNo) {
        await this.notificationService.sendMessage(
          shift.employee.whatsappNo,
          `Reminder: Kamu ada shift besok (${shift.startTime}–${shift.endTime}). Selamat bertugas!`,
        );
      }
    }

    this.logger.log(`Sent ${shiftsTomorrow.length} H-1 shift reminders.`);
  }

  /**
   * PRD Edge Case (Section 10): Owner 24h reminder for pending requests
   * Cron runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleOwnerPendingReminder() {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24h ago

    const pendingLeaves = await this.prisma.leaveRequest.findMany({
      where: { status: 'PENDING', createdAt: { lte: cutoff } },
      include: { employee: true, business: { include: { owners: true } } },
    });

    for (const leave of pendingLeaves) {
      for (const owner of leave.business.owners) {
        await this.notificationService.sendMessage(
          owner.whatsappNo,
          `Reminder: Request cuti dari ${leave.employee.name} (tanggal ${leave.date.toLocaleDateString('id-ID')}) sudah pending > 24 jam. Balas 'oke' atau 'tolak' untuk memproses.`,
        );
      }
    }
  }
}
