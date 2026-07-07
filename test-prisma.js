import prisma from './src/config/db.js';

async function test() {
  try {
    await prisma.exam.create({
      data: {
        id: 'TEST-999',
        course: 'Test',
        examName: 'Test',
        subject: 'Test',
        testPart: '1',
        testName: 'T1',
        eachMark: 1,
        duration: 10,
        negativeMark: 0,
        noOfQuestions: 1,
        status: 'Active',
        examMode: 'PDF',
        questions: {
          create: [
            {
              question: 'Q1',
              options: ['A','B','C','D'],
              optionsUrls: [],
              answer: 'A'
            }
          ]
        }
      }
    });
    console.log('Success');
  } catch(e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.exam.deleteMany({where:{id:'TEST-999'}});
    await prisma.$disconnect();
  }
}

test();
