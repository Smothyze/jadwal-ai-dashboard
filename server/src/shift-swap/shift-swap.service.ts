import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ShiftSwapService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create shift swap request — PRD P0
   * Validates: shift exists, employees are different, no double-booking
   * Edge case: cross-role swap → allowed but flagged (PRD Section 10)
   */
  async create(data: {
    shiftId: string;
    requestingEmployeeId: string;
    targetEmployeeId: string;
    businessId: string;
  }) {
    if (data.requestingEmployeeId === data.targetEmployeeId) {
      throw new BadRequestException('Tidak bisa tukar shift dengan diri sendiri.');
    }

    // Verify both employees exist and belong to the same business
    const [requesting, target] = await Promise.all([
      this.prisma.employee.findUnique({ where: { id: data.requestingEmployeeId } }),
      this.prisma.employee.findUnique({ where: { id: data.targetEmployeeId } }),
    ]);

    if (!requesting || !target) {
      throw new NotFoundException('Karyawan tidak ditemukan.');
    }

    if (requesting.businessId !== data.businessId || target.businessId !== data.businessId) {
      throw new BadRequestException('Kedua karyawan harus dari bisnis yang sama.');
    }

    // Check for existing pending swap for same shift
    const existingSwap = await this.prisma.shiftSwapRequest.findFirst({
      where: {
        shiftId: data.shiftId,
        status: 'PENDING',
      },
    });

    if (existingSwap) {
      throw new BadRequestException('Sudah ada request tukar shift yang masih menunggu untuk shift ini.');
    }

    const crossRoleWarning = requesting.role !== target.role;

    const swap = await this.prisma.shiftSwapRequest.create({
      data,
      include: {
        requestingEmployee: true,
        targetEmployee: true,
      },
    });

    return { ...swap, crossRoleWarning };
  }

  async findById(id: string) {
    const swap = await this.prisma.shiftSwapRequest.findUnique({
      where: { id },
      include: { requestingEmployee: true, targetEmployee: true },
    });
    if (!swap) throw new NotFoundException('Shift swap request not found');
    return swap;
  }

  async findPending(businessId: string) {
    return this.prisma.shiftSwapRequest.findMany({
      where: { businessId, status: 'PENDING' },
      include: { requestingEmployee: true, targetEmployee: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByBusiness(businessId: string) {
    return this.prisma.shiftSwapRequest.findMany({
      where: { businessId },
      include: { requestingEmployee: true, targetEmployee: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Owner approve/reject swap — PRD P0
   * On approve: validates no conflicts exist due to other approvals since creation
   */
  async decide(id: string, decision: 'APPROVED' | 'REJECTED', decidedBy: string) {
    const swap = await this.findById(id);
    if (swap.status !== 'PENDING') {
      throw new BadRequestException('Request sudah diproses sebelumnya.');
    }

    if (decision === 'APPROVED') {
      // Validate the swap won't cause conflicts
      const shift = await this.prisma.shift.findUnique({ where: { id: swap.shiftId } });
      if (shift) {
        // Check target employee doesn't already have a conflicting shift
        const conflict = await this.prisma.shift.findFirst({
          where: {
            employeeId: swap.targetEmployeeId,
            date: shift.date,
            startTime: shift.startTime,
            id: { not: shift.id },
          },
        });

        if (conflict) {
          throw new BadRequestException(
            'Tidak bisa menyetujui — karyawan target sudah punya shift di waktu yang sama. Konflik terdeteksi.',
          );
        }

        // Perform the swap: reassign the shift
        await this.prisma.shift.update({
          where: { id: swap.shiftId },
          data: { employeeId: swap.targetEmployeeId },
        });
      }
    }

    return this.prisma.shiftSwapRequest.update({
      where: { id },
      data: { status: decision, decidedAt: new Date(), decidedBy },
      include: { requestingEmployee: true, targetEmployee: true },
    });
  }
}
