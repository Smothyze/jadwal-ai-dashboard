import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Business ────────────────────────────────────────────────────────────────
  const business = await prisma.business.create({
    data: {
      name: 'Kopi Nusantara',
      timezone: 'Asia/Jakarta',
      maxHoursPerDay: 8,
      minStaffPerShift: 2,
      reminderHours: 24,
    },
  });
  console.log(`✅ Business: ${business.name} (${business.id})`);

  // ─── Owner ───────────────────────────────────────────────────────────────────
  const owner = await prisma.owner.create({
    data: {
      name: 'Budi Santoso',
      whatsappNo: '+6281234567890',
      businessId: business.id,
    },
  });
  console.log(`✅ Owner: ${owner.name}`);

  // ─── Employees ───────────────────────────────────────────────────────────────
  const employeesData = [
    { name: 'Rina Kusuma',    whatsappNo: '+6281200000001', role: 'Barista', rate: 15000 },
    { name: 'Dian Pratiwi',   whatsappNo: '+6281200000002', role: 'Kasir',   rate: 14000 },
    { name: 'Agus Setiawan',  whatsappNo: '+6281200000003', role: 'Barista', rate: 15000 },
    { name: 'Sari Wulandari', whatsappNo: '+6281200000004', role: 'Pelayan', rate: 13000 },
    { name: 'Benny Hasan',    whatsappNo: '+6281200000005', role: 'Dapur',   rate: 14000 },
    { name: 'Fitri Amalia',   whatsappNo: '+6281200000006', role: 'Kasir',   rate: 14000 },
    { name: 'Rudi Hartanto',  whatsappNo: '+6281200000007', role: 'Pelayan', rate: 13000 },
    { name: 'Maya Indah',     whatsappNo: '+6281200000008', role: 'Barista', rate: 15000 },
  ];

  const employees = [];
  for (const empData of employeesData) {
    const emp = await prisma.employee.create({
      data: {
        ...empData,
        businessId: business.id,
        isActive: empData.name !== 'Sari Wulandari', // Sari is on leave
      },
    });
    employees.push(emp);
    console.log(`✅ Employee: ${emp.name} (${emp.role})`);
  }

  // ─── Shifts (this week - published) ──────────────────────────────────────────
  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() + mondayOffset);
  weekStart.setHours(0, 0, 0, 0);

  const SHIFTS = [
    { startTime: '07:00', endTime: '15:00' },
    { startTime: '12:00', endTime: '20:00' },
    { startTime: '17:00', endTime: '00:00' },
  ];

  // Assign 2-3 employees per shift, per day
  const activeEmployees = employees.filter(e => e.isActive);
  let shiftCount = 0;

  for (let day = 0; day < 7; day++) {
    const shiftDate = new Date(weekStart);
    shiftDate.setDate(weekStart.getDate() + day);

    for (let si = 0; si < SHIFTS.length; si++) {
      const staffCount = si === 2 ? 1 : 2; // malam shift gets 1
      for (let s = 0; s < staffCount; s++) {
        const empIndex = (day * 3 + si + s) % activeEmployees.length;
        await prisma.shift.create({
          data: {
            date: shiftDate,
            startTime: SHIFTS[si].startTime,
            endTime: SHIFTS[si].endTime,
            employeeId: activeEmployees[empIndex].id,
            businessId: business.id,
            status: 'PUBLISHED',
          },
        });
        shiftCount++;
      }
    }
  }
  console.log(`✅ Created ${shiftCount} shifts for this week`);

  // ─── Leave Requests ──────────────────────────────────────────────────────────
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.leaveRequest.createMany({
    data: [
      {
        employeeId: employees[0].id, // Rina
        businessId: business.id,
        date: tomorrow,
        reason: 'Tukar shift dengan Agus',
        status: 'PENDING',
      },
      {
        employeeId: employees[3].id, // Sari
        businessId: business.id,
        date: nextWeek,
        reason: 'Cuti tahunan',
        status: 'PENDING',
      },
      {
        employeeId: employees[1].id, // Dian
        businessId: business.id,
        date: new Date(today.getTime() - 86400000), // yesterday
        reason: 'Izin sakit',
        status: 'APPROVED',
        decidedAt: new Date(today.getTime() - 43200000),
        decidedBy: 'Owner',
      },
    ],
  });
  console.log('✅ Created leave requests (2 pending, 1 approved)');

  // ─── Shift Swap Request ──────────────────────────────────────────────────────
  const shift = await prisma.shift.findFirst({
    where: { employeeId: employees[0].id, businessId: business.id },
  });

  if (shift) {
    await prisma.shiftSwapRequest.create({
      data: {
        shiftId: shift.id,
        requestingEmployeeId: employees[0].id, // Rina
        targetEmployeeId: employees[2].id,     // Agus
        businessId: business.id,
        status: 'PENDING',
      },
    });
    console.log('✅ Created shift swap request (pending)');
  }

  console.log('\n🎉 Seed complete! Business ID:', business.id);
  console.log('Use this ID in your dashboard: businessId=' + business.id);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
