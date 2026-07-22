import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Notification Service — PRD Section 9 (WhatsApp Message Templates)
 *
 * All outbound messages use friendly Indonesian informal tone:
 * - Konfirmasi jadwal dikirim
 * - Konfirmasi leave request diterima
 * - Notifikasi ke owner (request pending)
 * - Notifikasi hasil approval ke karyawan
 * - Broadcast jadwal final
 * - Klarifikasi
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private config: ConfigService) {}

  /**
   * Send WhatsApp message via Meta Cloud API
   * Falls back to logging if credentials not configured
   */
  async sendMessage(to: string, message: string): Promise<void> {
    const accessToken = this.config.get<string>('WHATSAPP_ACCESS_TOKEN');
    const phoneNumberId = this.config.get<string>('WHATSAPP_PHONE_NUMBER_ID');

    if (!accessToken || !phoneNumberId) {
      this.logger.log(`[DEV] Message to ${to}: ${message}`);
      return;
    }

    try {
      const response = await fetch(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to,
            type: 'text',
            text: { body: message },
          }),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        this.logger.error(`WhatsApp API error: ${JSON.stringify(error)}`);
      } else {
        this.logger.log(`Message sent to ${to}`);
      }
    } catch (err) {
      this.logger.error(`Failed to send message to ${to}:`, err);
    }
  }

  /**
   * Broadcast schedule to all affected employees — PRD P0
   * Template: "Jadwal kamu minggu {start}–{end} sudah final: {shifts}. Ada pertanyaan langsung chat aja ya."
   */
  async broadcastSchedule(
    employees: { whatsappNo: string; name: string; shifts: string[] }[],
    weekStart: string,
    weekEnd: string,
  ): Promise<void> {
    for (const emp of employees) {
      const shiftList = emp.shifts.join('\n');
      await this.sendMessage(
        emp.whatsappNo,
        `Jadwal kamu minggu ${weekStart}–${weekEnd} sudah final:\n${shiftList}\nAda pertanyaan langsung chat aja ya.`,
      );
    }
  }
}
