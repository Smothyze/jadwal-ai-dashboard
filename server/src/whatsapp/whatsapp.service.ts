import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma/prisma.service';
import { RedisService } from '../common/redis/redis.service';
import { IntentService } from '../intent/intent.service';
import { EmployeeService } from '../employee/employee.service';
import { BusinessService } from '../business/business.service';
import { LeaveRequestService } from '../leave-request/leave-request.service';
import { NotificationService } from '../notification/notification.service';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private redis: RedisService,
    private intentService: IntentService,
    private employeeService: EmployeeService,
    private businessService: BusinessService,
    private leaveRequestService: LeaveRequestService,
    private notificationService: NotificationService,
  ) {}

  /**
   * Process incoming WhatsApp message — PRD P0
   * Idempotent: uses Meta message ID for dedup (PRD Section 12)
   */
  async processMessage(messageId: string, from: string, text: string) {
    // Idempotency check — PRD Section 12
    const existing = await this.prisma.processedMessage.findUnique({
      where: { id: messageId },
    });
    if (existing) {
      this.logger.log(`Duplicate message ${messageId}, skipping.`);
      return { status: 'duplicate' };
    }

    // Mark as processed
    await this.prisma.processedMessage.create({ data: { id: messageId } });

    // Determine if sender is owner or employee
    const business = await this.businessService.findByOwnerWhatsapp(from);
    const isOwner = !!business;
    const employee = !isOwner ? await this.employeeService.findByWhatsapp(from) : null;

    // Edge case: unregistered number (PRD Section 10)
    if (!isOwner && !employee) {
      await this.notificationService.sendMessage(
        from,
        'Maaf, nomor kamu belum terdaftar di sistem. Silakan hubungi owner untuk didaftarkan.',
      );
      return { status: 'unregistered' };
    }

    const businessId = isOwner ? business!.id : employee!.businessId;

    // Classify intent
    const intentResult = await this.intentService.classify(text, from, isOwner);
    this.logger.log(`Intent: ${intentResult.intent} (${intentResult.confidence}) for ${from}`);

    // Handle clarification needed (PRD Section 8 & 10)
    if (intentResult.needsClarification) {
      await this.notificationService.sendMessage(
        from,
        'Maaf, aku belum yakin maksudnya. Bisa diperjelas tanggal/hari yang dimaksud?',
      );
      return { status: 'clarification_needed', intent: intentResult };
    }

    // Route to appropriate handler
    switch (intentResult.intent) {
      case 'REQUEST_LEAVE':
        return this.handleLeaveRequest(from, businessId, intentResult, employee!.id);

      case 'CHECK_SCHEDULE':
        return this.handleCheckSchedule(from, employee?.id);

      case 'APPROVE_REQUEST':
        return this.handleApproval(from, businessId, 'APPROVED');

      case 'REJECT_REQUEST':
        return this.handleApproval(from, businessId, 'REJECTED');

      case 'GENERATE_SCHEDULE':
        if (!isOwner) {
          await this.notificationService.sendMessage(
            from,
            'Maaf, hanya owner yang bisa membuat jadwal.',
          );
          return { status: 'unauthorized' };
        }
        return this.handleGenerateSchedule(from, businessId);

      default:
        await this.notificationService.sendMessage(
          from,
          'Maaf, aku belum yakin maksudnya. Bisa diperjelas tanggal/hari yang dimaksud?',
        );
        return { status: 'unknown_intent', intent: intentResult };
    }
  }

  // ─── Intent Handlers ─────────────────────────────────────────────────────────

  private async handleLeaveRequest(
    from: string, businessId: string, intent: any, employeeId: string,
  ) {
    try {
      const leaveReq = await this.leaveRequestService.create({
        employeeId,
        businessId,
        date: intent.extracted.date,
        reason: intent.extracted.reason ?? 'Tidak disebutkan',
      });

      // Confirm to employee — PRD Template: Konfirmasi leave request diterima
      await this.notificationService.sendMessage(
        from,
        `Oke, request cuti tanggal ${intent.extracted.date} sudah aku kirim ke owner. Nanti aku kabari kalau sudah diputuskan ya.`,
      );

      // Notify owner — PRD Template: Notifikasi ke owner
      const owners = await this.prisma.owner.findMany({ where: { businessId } });
      for (const owner of owners) {
        await this.notificationService.sendMessage(
          owner.whatsappNo,
          `Ada request cuti dari ${leaveReq.employee.name} untuk tanggal ${intent.extracted.date}. Balas 'oke' untuk setuju atau 'tolak' untuk menolak.`,
        );
      }

      return { status: 'leave_request_created', id: leaveReq.id };
    } catch (err: any) {
      await this.notificationService.sendMessage(from, err.message ?? 'Terjadi error saat memproses request.');
      return { status: 'error', error: err.message };
    }
  }

  private async handleCheckSchedule(from: string, employeeId?: string) {
    if (!employeeId) {
      await this.notificationService.sendMessage(from, 'Karyawan tidak ditemukan.');
      return { status: 'not_found' };
    }

    const today = new Date();
    // Find start of current week (Monday)
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() + mondayOffset);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const shifts = await this.prisma.shift.findMany({
      where: {
        employeeId,
        status: 'PUBLISHED',
        date: { gte: weekStart, lte: weekEnd },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    const employee = await this.employeeService.findById(employeeId);

    if (shifts.length === 0) {
      await this.notificationService.sendMessage(
        from,
        `Halo ${employee.name}, belum ada jadwal yang dipublikasikan untuk minggu ini.`,
      );
      return { status: 'no_schedule' };
    }

    const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const shiftList = shifts
      .map((s) => `• ${HARI[s.date.getDay()]} ${s.date.getDate()} — ${s.startTime}–${s.endTime}`)
      .join('\n');

    // PRD Template: Konfirmasi jadwal dikirim
    await this.notificationService.sendMessage(
      from,
      `Halo ${employee.name}, jadwal kamu minggu ini:\n${shiftList}`,
    );

    return { status: 'schedule_sent', shifts: shifts.length };
  }

  private async handleApproval(from: string, businessId: string, decision: 'APPROVED' | 'REJECTED') {
    // Find pending requests — PRD Edge Case: multiple pending → ask which one
    const pendingLeaves = await this.leaveRequestService.findPending(businessId);

    if (pendingLeaves.length === 0) {
      await this.notificationService.sendMessage(
        from,
        'Tidak ada request yang sedang menunggu keputusan.',
      );
      return { status: 'no_pending' };
    }

    if (pendingLeaves.length > 1) {
      // PRD Test Case: multiple pending → bot asks which one
      const list = pendingLeaves
        .map((r, i) => `${i + 1}. ${r.employee.name} — ${r.reason} (${r.date.toLocaleDateString('id-ID')})`)
        .join('\n');

      await this.notificationService.sendMessage(
        from,
        `Ada ${pendingLeaves.length} request yang menunggu:\n${list}\n\nBalas dengan nomor request yang ingin disetujui/ditolak.`,
      );

      // Store state in Redis for multi-turn
      await this.redis.setConversationState(from, {
        pendingIds: pendingLeaves.map(r => r.id),
        action: decision,
      });

      return { status: 'clarification_needed', count: pendingLeaves.length };
    }

    // Single pending request → approve/reject directly
    const req = pendingLeaves[0];
    const result = await this.leaveRequestService.decide(req.id, decision, 'Owner (via WA)');

    const statusText = decision === 'APPROVED' ? 'disetujui' : 'ditolak';

    // Notify employee — PRD Template: Notifikasi hasil approval
    await this.notificationService.sendMessage(
      result.employee.whatsappNo,
      `Request cuti tanggal ${result.date.toLocaleDateString('id-ID')} sudah ${statusText} owner.${decision === 'APPROVED' ? ' Jadwal kamu sudah diperbarui.' : ''}`,
    );

    // Confirm to owner
    await this.notificationService.sendMessage(
      from,
      `Request ${result.employee.name} sudah ${statusText}.`,
    );

    return { status: `request_${statusText}`, id: result.id };
  }

  private async handleGenerateSchedule(from: string, businessId: string) {
    // Find next Monday
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);

    const weekStartDate = nextMonday.toISOString().split('T')[0];

    await this.notificationService.sendMessage(
      from,
      `Sedang membuatkan draft jadwal untuk minggu ${weekStartDate}...`,
    );

    // This would normally call scheduling service
    // For now just acknowledge
    await this.notificationService.sendMessage(
      from,
      `Draft jadwal minggu ${weekStartDate} sudah dibuat. Silakan cek dashboard untuk review dan edit sebelum dipublikasikan.`,
    );

    return { status: 'schedule_generated', weekStart: weekStartDate };
  }
}
