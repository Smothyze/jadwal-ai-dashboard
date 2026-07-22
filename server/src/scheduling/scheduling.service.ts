import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { LeaveRequestService } from '../leave-request/leave-request.service';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface ShiftTemplate {
  label: string;
  startTime: string;
  endTime: string;
  hours: number;
}

const DEFAULT_SHIFTS: ShiftTemplate[] = [
  { label: 'pagi',  startTime: '07:00', endTime: '15:00', hours: 8 },
  { label: 'sore',  startTime: '12:00', endTime: '20:00', hours: 8 },
  { label: 'malam', startTime: '17:00', endTime: '00:00', hours: 7 },
];

@Injectable()
export class SchedulingService {
  constructor(
    private prisma: PrismaService,
    private leaveRequestService: LeaveRequestService,
  ) {}

  /**
   * Generate draft schedule for a week — PRD P0
   * Rule-based algorithm (not ML — per PRD Section 3):
   * 1. Get active employees
   * 2. Get approved leaves for the week
   * 3. Assign employees to shifts, ensuring:
   *    - No double-booking
   *    - No exceeding maxHoursPerDay (🟡 configurable)
   *    - Skip employees on approved leave
   *    - Minimum staff per shift (🟡 configurable)
   */
  async generateDraft(businessId: string, weekStartDate: string) {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('Business not found');

    const startDate = new Date(weekStartDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    // Get active employees
    const employees = await this.prisma.employee.findMany({
      where: { businessId, isActive: true },
    });

    if (employees.length === 0) {
      throw new BadRequestException('Tidak ada karyawan aktif untuk dijadwalkan.');
    }

    // Get approved leaves for this week
    const approvedLeaves = await this.leaveRequestService.getApprovedLeaves(
      businessId, startDate, endDate,
    );
    const leaveMap = new Map<string, Set<string>>(); // employeeId → Set of date strings
    for (const leave of approvedLeaves) {
      const dateStr = leave.date.toISOString().split('T')[0];
      if (!leaveMap.has(leave.employeeId)) {
        leaveMap.set(leave.employeeId, new Set());
      }
      leaveMap.get(leave.employeeId)!.add(dateStr);
    }

    // Delete existing drafts for this week
    await this.prisma.shift.deleteMany({
      where: {
        businessId,
        status: 'DRAFT',
        date: { gte: startDate, lte: endDate },
      },
    });

    // Generate shifts for each day
    const shifts: { date: Date; startTime: string; endTime: string; employeeId: string; businessId: string }[] = [];

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(currentDate.getDate() + dayOffset);
      const dateStr = currentDate.toISOString().split('T')[0];

      // Track hours per employee for this day
      const dailyHours = new Map<string, number>();

      for (const shiftTemplate of DEFAULT_SHIFTS) {
        // Get available employees for this shift (not on leave, not exceeding daily hours)
        const availableEmployees = employees.filter((emp) => {
          // Check if on approved leave
          const empLeaves = leaveMap.get(emp.id);
          if (empLeaves?.has(dateStr)) return false;

          // Check daily hours limit
          const currentHours = dailyHours.get(emp.id) ?? 0;
          if (currentHours + shiftTemplate.hours > business.maxHoursPerDay) return false;

          // Check if already assigned to this exact shift time (double-booking)
          const alreadyAssigned = shifts.some(
            (s) => s.employeeId === emp.id &&
              s.date.toISOString().split('T')[0] === dateStr &&
              s.startTime === shiftTemplate.startTime,
          );
          if (alreadyAssigned) return false;

          return true;
        });

        // Assign employees — round-robin to distribute fairly
        const needed = Math.min(business.minStaffPerShift, availableEmployees.length);
        const assigned = availableEmployees.slice(0, Math.max(needed, 1));

        for (const emp of assigned) {
          shifts.push({
            date: currentDate,
            startTime: shiftTemplate.startTime,
            endTime: shiftTemplate.endTime,
            employeeId: emp.id,
            businessId,
          });

          const prevHours = dailyHours.get(emp.id) ?? 0;
          dailyHours.set(emp.id, prevHours + shiftTemplate.hours);
        }
      }
    }

    // Batch create all shifts as DRAFT
    const created = await this.prisma.shift.createMany({ data: shifts });

    return {
      weekStart: weekStartDate,
      weekEnd: endDate.toISOString().split('T')[0],
      totalShifts: created.count,
      status: 'DRAFT',
    };
  }

  /** Edit one shift slot in a draft — PRD P0 */
  async editShift(shiftId: string, data: { employeeId?: string; startTime?: string; endTime?: string }) {
    const shift = await this.prisma.shift.findUnique({
      where: { id: shiftId },
      include: { business: true },
    });

    if (!shift) throw new NotFoundException('Shift not found');
    if (shift.status !== 'DRAFT') {
      throw new BadRequestException('Hanya shift berstatus DRAFT yang bisa diedit.');
    }

    // If changing employee, validate no double-booking
    if (data.employeeId) {
      const dateStr = shift.date.toISOString().split('T')[0];
      const startTime = data.startTime ?? shift.startTime;

      const conflict = await this.prisma.shift.findFirst({
        where: {
          employeeId: data.employeeId,
          date: shift.date,
          startTime,
          id: { not: shiftId },
        },
      });

      if (conflict) {
        throw new BadRequestException('Karyawan sudah dijadwalkan di waktu yang sama (double-booking).');
      }

      // Check daily hours
      const dayShifts = await this.prisma.shift.findMany({
        where: {
          employeeId: data.employeeId,
          date: shift.date,
          id: { not: shiftId },
        },
      });

      const totalHours = dayShifts.reduce((sum, s) => {
        return sum + this.calculateHours(s.startTime, s.endTime);
      }, 0);

      const newHours = this.calculateHours(
        data.startTime ?? shift.startTime,
        data.endTime ?? shift.endTime,
      );

      if (totalHours + newHours > shift.business.maxHoursPerDay) {
        throw new BadRequestException(
          `Karyawan akan melebihi batas ${shift.business.maxHoursPerDay} jam/hari.`,
        );
      }
    }

    return this.prisma.shift.update({
      where: { id: shiftId },
      data,
      include: { employee: true },
    });
  }

  /** Publish schedule — change all DRAFTs to PUBLISHED for the week — PRD P0 */
  async publish(businessId: string, weekStartDate: string) {
    const startDate = new Date(weekStartDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    const result = await this.prisma.shift.updateMany({
      where: {
        businessId,
        status: 'DRAFT',
        date: { gte: startDate, lte: endDate },
      },
      data: { status: 'PUBLISHED' },
    });

    if (result.count === 0) {
      throw new BadRequestException('Tidak ada jadwal draft untuk dipublikasikan.');
    }

    // Get published shifts with employees for broadcast
    const publishedShifts = await this.prisma.shift.findMany({
      where: {
        businessId,
        status: 'PUBLISHED',
        date: { gte: startDate, lte: endDate },
      },
      include: { employee: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    return {
      published: result.count,
      weekStart: weekStartDate,
      shifts: publishedShifts,
    };
  }

  /** Get schedule for a week */
  async getWeekSchedule(businessId: string, weekStartDate: string) {
    const startDate = new Date(weekStartDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    return this.prisma.shift.findMany({
      where: {
        businessId,
        date: { gte: startDate, lte: endDate },
      },
      include: { employee: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  /** Get schedule for a specific employee */
  async getEmployeeSchedule(employeeId: string, weekStartDate: string) {
    const startDate = new Date(weekStartDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);

    return this.prisma.shift.findMany({
      where: {
        employeeId,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private calculateHours(startTime: string, endTime: string): number {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);

    let startMinutes = sh * 60 + sm;
    let endMinutes = eh * 60 + em;

    // Handle overnight shifts (e.g., 17:00–00:00)
    if (endMinutes <= startMinutes) {
      endMinutes += 24 * 60;
    }

    return (endMinutes - startMinutes) / 60;
  }
}
