import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class LeaveRequestService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a leave request — PRD P0: REQUEST_LEAVE
   * Edge case: reject if date is in the past (PRD Section 10)
   */
  async create(data: { employeeId: string; businessId: string; date: string; reason: string }) {
    const requestDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (requestDate < today) {
      throw new BadRequestException(
        'Tidak bisa mengajukan cuti untuk tanggal yang sudah lewat.',
      );
    }

    return this.prisma.leaveRequest.create({
      data: {
        employeeId: data.employeeId,
        businessId: data.businessId,
        date: requestDate,
        reason: data.reason,
      },
      include: { employee: true },
    });
  }

  async findById(id: string) {
    const req = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: true },
    });
    if (!req) throw new NotFoundException('Leave request not found');
    return req;
  }

  async findPending(businessId: string) {
    return this.prisma.leaveRequest.findMany({
      where: { businessId, status: 'PENDING' },
      include: { employee: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByBusiness(businessId: string) {
    return this.prisma.leaveRequest.findMany({
      where: { businessId },
      include: { employee: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Get approved leaves for a date range (used by schedule generation) */
  async getApprovedLeaves(businessId: string, startDate: Date, endDate: Date) {
    return this.prisma.leaveRequest.findMany({
      where: {
        businessId,
        status: 'APPROVED',
        date: { gte: startDate, lte: endDate },
      },
      include: { employee: true },
    });
  }

  /**
   * Owner approve/reject — PRD P0
   * Audit: records who decided and when
   */
  async decide(id: string, decision: 'APPROVED' | 'REJECTED', decidedBy: string) {
    const req = await this.findById(id);
    if (req.status !== 'PENDING') {
      throw new BadRequestException('Request sudah diproses sebelumnya.');
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: decision,
        decidedAt: new Date(),
        decidedBy,
      },
      include: { employee: true },
    });
  }
}
