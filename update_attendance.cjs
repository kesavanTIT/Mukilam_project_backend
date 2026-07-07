const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.attendance.updateMany({
  where: { session: { in: ['Hostel-Morning', 'Hostel-Evening'] } },
  data: { isEligible: true }
}).then(res => {
  console.log(res);
  prisma.$disconnect();
});
