import { Test, TestingModule } from '@nestjs/testing';
import { LeaveRequestService } from './leave-request.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { BadRequestException } from '@nestjs/common';

describe('LeaveRequestService (PRD Section 13 Test Cases)', () => {
  let service: LeaveRequestService;
  let prisma: PrismaService;

  const mockPrisma = {
    leaveRequest: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeaveRequestService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<LeaveRequestService>(LeaveRequestService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should reject leave request for a date in the past (PRD Test Case 9)', async () => {
      const pastDate = '2020-01-01';

      await expect(
        service.create({
          employeeId: 'emp-1',
          businessId: 'biz-1',
          date: pastDate,
          reason: 'Acara keluarga',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create leave request with status PENDING for future date (PRD Test Case 1)', async () => {
      const futureDate = '2030-01-01';
      mockPrisma.leaveRequest.create.mockResolvedValue({
        id: 'leave-1',
        employeeId: 'emp-1',
        businessId: 'biz-1',
        date: new Date(futureDate),
        reason: 'Acara keluarga',
        status: 'PENDING',
      });

      const result = await service.create({
        employeeId: 'emp-1',
        businessId: 'biz-1',
        date: futureDate,
        reason: 'Acara keluarga',
      });

      expect(result.status).toBe('PENDING');
      expect(mockPrisma.leaveRequest.create).toHaveBeenCalled();
    });
  });

  describe('decide', () => {
    it('should update status to APPROVED when owner approves (PRD Test Case 3)', async () => {
      mockPrisma.leaveRequest.findUnique.mockResolvedValue({
        id: 'leave-1',
        status: 'PENDING',
      });

      mockPrisma.leaveRequest.update.mockResolvedValue({
        id: 'leave-1',
        status: 'APPROVED',
        decidedBy: 'Owner',
      });

      const result = await service.decide('leave-1', 'APPROVED', 'Owner');
      expect(result.status).toBe('APPROVED');
      expect(mockPrisma.leaveRequest.update).toHaveBeenCalledWith({
        where: { id: 'leave-1' },
        data: expect.objectContaining({
          status: 'APPROVED',
          decidedBy: 'Owner',
        }),
        include: { employee: true },
      });
    });
  });
});
