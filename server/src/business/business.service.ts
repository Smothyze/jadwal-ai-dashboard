import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BusinessService {
  constructor(private prisma: PrismaService) {}

  async create(data: Prisma.BusinessCreateInput) {
    return this.prisma.business.create({ data });
  }

  async findById(id: string) {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: { owners: true },
    });
    if (!business) throw new NotFoundException('Business not found');
    return business;
  }

  async update(id: string, data: Prisma.BusinessUpdateInput) {
    await this.findById(id); // ensure exists
    return this.prisma.business.update({ where: { id }, data });
  }

  /** Find business by owner's WhatsApp number */
  async findByOwnerWhatsapp(whatsappNo: string) {
    const owner = await this.prisma.owner.findUnique({
      where: { whatsappNo },
      include: { business: true },
    });
    return owner?.business ?? null;
  }
}
