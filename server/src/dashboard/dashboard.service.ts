import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Dashboard summary metrics — PRD Section 6.2: GET /dashboard/summary
   * Returns: active employees, shifts this week, pending count, estimated labor cost
   */
  async getSummary(businessId: string) {
    const today = new Date();
    // Start of current week (Monday)
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() + mondayOffset);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    // Previous week for comparison
    const prevWeekStart = new Date(weekStart);
    prevWeekStart.setDate(prevWeekStart.getDate() - 7);
    const prevWeekEnd = new Date(weekStart);
    prevWeekEnd.setMilliseconds(-1);

    const [
      activeEmployees,
      totalEmployees,
      shiftsThisWeek,
      shiftsPrevWeek,
      pendingLeaves,
      pendingSwaps,
      allEmployees,
    ] = await Promise.all([
      this.prisma.employee.count({ where: { businessId, isActive: true } }),
      this.prisma.employee.count({ where: { businessId } }),
      this.prisma.shift.findMany({
        where: { businessId, date: { gte: weekStart, lte: weekEnd } },
        include: { employee: true },
      }),
      this.prisma.shift.findMany({
        where: { businessId, date: { gte: prevWeekStart, lte: prevWeekEnd } },
        include: { employee: true },
      }),
      this.prisma.leaveRequest.count({ where: { businessId, status: 'PENDING' } }),
      this.prisma.shiftSwapRequest.count({ where: { businessId, status: 'PENDING' } }),
      this.prisma.employee.findMany({ where: { businessId, isActive: true } }),
    ]);

    // Calculate labor cost
    const employeeRateMap = new Map(allEmployees.map(e => [e.id, e.rate]));

    const calculateLaborCost = (shifts: any[]) => {
      return shifts.reduce((total, shift) => {
        const rate = employeeRateMap.get(shift.employeeId) ?? 0;
        const hours = this.calculateHours(shift.startTime, shift.endTime);
        return total + (rate * hours);
      }, 0);
    };

    const laborCostThisWeek = calculateLaborCost(shiftsThisWeek);
    const laborCostPrevWeek = calculateLaborCost(shiftsPrevWeek);

    const totalHoursThisWeek = shiftsThisWeek.reduce(
      (sum, s) => sum + this.calculateHours(s.startTime, s.endTime),
      0,
    );
    const totalHoursPrevWeek = shiftsPrevWeek.reduce(
      (sum, s) => sum + this.calculateHours(s.startTime, s.endTime),
      0,
    );

    // Daily breakdown for chart
    const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const dailyLaborCost = HARI.map((hari, i) => {
      const date = new Date(weekStart);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      const dayShifts = shiftsThisWeek.filter(
        s => s.date.toISOString().split('T')[0] === dateStr,
      );
      const prevDayDate = new Date(prevWeekStart);
      prevDayDate.setDate(prevDayDate.getDate() + i);
      const prevDateStr = prevDayDate.toISOString().split('T')[0];
      const prevDayShifts = shiftsPrevWeek.filter(
        s => s.date.toISOString().split('T')[0] === prevDateStr,
      );

      return {
        hari,
        mingguIni: calculateLaborCost(dayShifts),
        mingguLalu: calculateLaborCost(prevDayShifts),
      };
    });

    return {
      karyawanAktif: activeEmployees,
      totalKaryawan: totalEmployees,
      totalShiftMingguIni: shiftsThisWeek.length,
      totalJamMingguIni: Math.round(totalHoursThisWeek),
      totalJamMingguLalu: Math.round(totalHoursPrevWeek),
      pendingRequests: pendingLeaves + pendingSwaps,
      pendingLeaves,
      pendingSwaps,
      laborCostMingguIni: laborCostThisWeek,
      laborCostMingguLalu: laborCostPrevWeek,
      laborCostDelta: laborCostPrevWeek > 0
        ? Math.round(((laborCostThisWeek - laborCostPrevWeek) / laborCostPrevWeek) * 100)
        : 0,
      dailyLaborCost,
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: weekEnd.toISOString().split('T')[0],
    };
  }

  /** Get recent activity for dashboard feed */
  async getRecentActivity(businessId: string, limit = 10) {
    const [leaves, swaps] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where: { businessId },
        include: { employee: true },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      this.prisma.shiftSwapRequest.findMany({
        where: { businessId },
        include: { requestingEmployee: true, targetEmployee: true },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
    ]);

    // Merge and sort by createdAt
    const activities = [
      ...leaves.map(l => ({
        id: l.id,
        type: 'leave' as const,
        pesan: `${l.employee.name} mengajukan cuti — ${l.date.toLocaleDateString('id-ID')}`,
        waktu: l.createdAt,
        status: l.status,
      })),
      ...swaps.map(s => ({
        id: s.id,
        type: 'swap' as const,
        pesan: `${s.requestingEmployee.name} mengajukan tukar shift dengan ${s.targetEmployee.name}`,
        waktu: s.createdAt,
        status: s.status,
      })),
    ]
      .sort((a, b) => b.waktu.getTime() - a.waktu.getTime())
      .slice(0, limit);

    return activities;
  }

  /** Get all approval items (leaves + swaps) for the approval page */
  async getApprovalLog(businessId: string) {
    const [leaves, swaps] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where: { businessId },
        include: { employee: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.shiftSwapRequest.findMany({
        where: { businessId },
        include: { requestingEmployee: true, targetEmployee: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      leaveRequests: leaves,
      shiftSwapRequests: swaps,
    };
  }

  private calculateHours(startTime: string, endTime: string): number {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    let startMinutes = sh * 60 + sm;
    let endMinutes = eh * 60 + em;
    if (endMinutes <= startMinutes) endMinutes += 24 * 60;
    return (endMinutes - startMinutes) / 60;
  }
}
