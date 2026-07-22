import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) {}

  async create(data: { name: string; whatsappNo: string; role?: string; rate?: number; businessId: string }) {
    return this.prisma.employee.create({ data });
  }

  async findById(id: string) {
    const emp = await this.prisma.employee.findUnique({ where: { id } });
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async findByWhatsapp(whatsappNo: string) {
    return this.prisma.employee.findUnique({
      where: { whatsappNo },
      include: { business: true },
    });
  }

  async findByBusiness(businessId: string, activeOnly = true) {
    return this.prisma.employee.findMany({
      where: { businessId, ...(activeOnly ? { isActive: true } : {}) },
      orderBy: { name: 'asc' },
    });
  }

  async update(id: string, data: { name?: string; whatsappNo?: string; role?: string; rate?: number; isActive?: boolean }) {
    await this.findById(id);
    return this.prisma.employee.update({ where: { id }, data });
  }

  /** Deactivate employee — shifts that haven't happened yet need reassignment (PRD Section 10) */
  async deactivate(id: string) {
    return this.prisma.employee.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
