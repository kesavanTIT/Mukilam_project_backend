const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.attendance.findMany().then(r => {
  console.log(r.filter(x => x.session.includes('Hostel')));
  prisma.$disconnect();
});
