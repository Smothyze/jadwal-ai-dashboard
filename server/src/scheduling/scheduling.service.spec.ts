import { Test, TestingModule } from '@nestjs/testing';
import { SchedulingService } from './scheduling.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { LeaveRequestService } from '../leave-request/leave-request.service';
import { BadRequestException } from '@nestjs/common';

describe('SchedulingService (PRD Section 13 Test Cases)', () => {
  let service: SchedulingService;
  let prisma: PrismaService;
  let leaveService: LeaveRequestService;

  const mockPrisma = {
    business: { findUnique: jest.fn() },
    employee: { findMany: jest.fn() },
    shift: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const mockLeaveService = {
    getApprovedLeaves: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SchedulingService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: LeaveRequestService, useValue: mockLeaveService },
      ],
    }).compile();

    service = module.get<SchedulingService>(SchedulingService);
    prisma = module.get<PrismaService>(PrismaService);
    leaveService = module.get<LeaveRequestService>(LeaveRequestService);

    jest.clearAllMocks();
  });

  describe('generateDraft', () => {
    it('should skip employees with APPROVED leave in that week (PRD Test Case 5)', async () => {
      const businessId = 'biz-1';
      const weekStart = '2026-07-20';

      mockPrisma.business.findUnique.mockResolvedValue({
        id: businessId,
        maxHoursPerDay: 8,
        minStaffPerShift: 2,
      });

      mockPrisma.employee.findMany.mockResolvedValue([
        { id: 'emp-1', name: 'Rina', isActive: true },
        { id: 'emp-2', name: 'Dian', isActive: true },
        { id: 'emp-3', name: 'Agus', isActive: true },
      ]);

      // emp-1 has approved leave on 2026-07-20
      mockLeaveService.getApprovedLeaves.mockResolvedValue([
        {
          employeeId: 'emp-1',
          date: new Date('2026-07-20'),
        },
      ]);

      mockPrisma.shift.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.shift.createMany.mockResolvedValue({ count: 18 });

      const result = await service.generateDraft(businessId, weekStart);

      expect(result.status).toEqual('DRAFT');
      expect(mockPrisma.shift.createMany).toHaveBeenCalled();

      const createdShifts = mockPrisma.shift.createMany.mock.calls[0][0].data;
      // Ensure emp-1 was NOT scheduled on 2026-07-20
      const emp1ShiftsOnLeaveDate = createdShifts.filter(
        (s: any) =>
          s.employeeId === 'emp-1' &&
          s.date.toISOString().split('T')[0] === '2026-07-20',
      );
      expect(emp1ShiftsOnLeaveDate.length).toBe(0);
    });
  });

  describe('editShift', () => {
    it('should reject shift edit if it causes double-booking (PRD Test Case 6)', async () => {
      mockPrisma.shift.findUnique.mockResolvedValue({
        id: 'shift-1',
        date: new Date('2026-07-20'),
        startTime: '07:00',
        endTime: '15:00',
        status: 'DRAFT',
        business: { maxHoursPerDay: 8 },
      });

      // Conflict exists
      mockPrisma.shift.findFirst.mockResolvedValue({
        id: 'shift-existing',
        employeeId: 'emp-2',
        startTime: '07:00',
      });

      await expect(
        service.editShift('shift-1', { employeeId: 'emp-2', startTime: '07:00' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
