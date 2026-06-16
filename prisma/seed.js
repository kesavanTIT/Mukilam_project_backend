import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const initialStudents = [
  {
    id: 'MA2026-001',
    name: 'Aravind Adithya',
    fatherName: 'K. Adithyan',
    fatherOccupation: 'Farmer',
    motherName: 'A. Lakshmi',
    dob: '2004-05-12',
    community: 'BC',
    subCaste: 'Vellalar',
    education: 'B.Sc Physics',
    courses: ['Police-PC', 'TNPSC'],
    course: 'Police-PC, TNPSC',
    feesTotal: 25000,
    feesPaid: 15000,
    prescribsName: 'S. Rajan',
    prescribsNumber: '9444123456',
    address: '14, Anna Nagar 2nd Street, Madurai',
    mobile1: '9845123456',
    mobile2: '9745123456',
    fatherNumber: '9645123456',
    motherNumber: '9545123456',
    email: 'aravind.adithya@gmail.com',
    bloodGroup: 'O+',
    aadhar: '123456789012',
    examRegisterNumber: 'POL2026001',
    hostel: 'ROOM H1',
    hostelFee: 6000,
    hostelPaid: 6000,
    ncc: 'B',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-01',
    height: '172 cm',
    weight: '68 kg',
    profileImage: '',
    referredFrom: ['Friend', 'Youtube'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'MA2026-002',
    name: 'Bhavani Jayam',
    fatherName: 'M. Jayam',
    fatherOccupation: 'Business',
    motherName: 'J. Vennila',
    dob: '2005-09-21',
    community: 'MBC',
    subCaste: 'Vanniyar',
    education: 'HSC',
    courses: ['TNPSC'],
    course: 'TNPSC',
    feesTotal: 15000,
    feesPaid: 15000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '45, Gandhi Road, Dindigul',
    mobile1: '9845234567',
    mobile2: '',
    fatherNumber: '9645234567',
    motherNumber: '9545234567',
    email: 'bhavani.j@gmail.com',
    bloodGroup: 'A+',
    aadhar: '987654321098',
    examRegisterNumber: 'PSC2026002',
    hostel: 'No',
    hostelFee: 0,
    hostelPaid: 0,
    ncc: 'No',
    exArmy: 'No',
    sportsQuota: 'Yes',
    sportsQuotaDetails: 'District Level Hockey Player',
    dateJoined: '2026-06-02',
    height: '165 cm',
    weight: '55 kg',
    profileImage: '',
    referredFrom: ['TV', 'Friend'],
    gender: 'Female',
    status: 'Active'
  },
  {
    id: 'MA2026-003',
    name: 'Chandra Prakash',
    fatherName: 'P. Chandra',
    fatherOccupation: 'Government Staff',
    motherName: 'C. Shanthi',
    dob: '2003-02-14',
    community: 'SC',
    subCaste: 'Adi Dravidar',
    education: 'Diploma in Mech',
    courses: ['RPF', 'RAILWAY'],
    course: 'RPF, RAILWAY',
    feesTotal: 30000,
    feesPaid: 15000,
    prescribsName: 'K. Selvam',
    prescribsNumber: '9159520765',
    address: '88, VOC Street, Trichy',
    mobile1: '9845345678',
    mobile2: '9745345678',
    fatherNumber: '9645345678',
    motherNumber: '9545345678',
    email: 'chandra.p@gmail.com',
    bloodGroup: 'B+',
    aadhar: '456789012345',
    examRegisterNumber: 'RLY2026003',
    hostel: 'ROOM H3',
    hostelFee: 6000,
    hostelPaid: 2000,
    ncc: 'C',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-03',
    height: '180 cm',
    weight: '75 kg',
    profileImage: '',
    referredFrom: ['Old Student'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'MA2026-004',
    name: 'Dhivya V.',
    fatherName: 'S. Vijay',
    fatherOccupation: 'Mechanic',
    motherName: 'V. Sundari',
    dob: '2005-11-30',
    community: 'Others',
    subCaste: 'Others',
    education: 'HSC',
    courses: ['SSC', 'Police-S.I'],
    course: 'SSC, Police-S.I',
    feesTotal: 28000,
    feesPaid: 20000,
    prescribsName: 'M. Abirami',
    prescribsNumber: '9159520765',
    address: '12, Netaji Nagar, Salem',
    mobile1: '9845456789',
    mobile2: '',
    fatherNumber: '9645456789',
    motherNumber: '9545456789',
    email: 'dhivya.v@gmail.com',
    bloodGroup: 'O-',
    aadhar: '567890123456',
    examRegisterNumber: 'SSC2026004',
    hostel: 'No',
    hostelFee: 0,
    hostelPaid: 0,
    ncc: 'No',
    exArmy: 'Yes',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-04',
    height: '168 cm',
    weight: '58 kg',
    profileImage: '',
    referredFrom: ['Youtube'],
    gender: 'Female',
    status: 'Active'
  },
  {
    id: 'MA2026-005',
    name: 'Eshwar S.',
    fatherName: 'V. Sundar',
    fatherOccupation: 'Teacher',
    motherName: 'S. Rajeshwari',
    dob: '2004-08-04',
    community: 'BCM',
    subCaste: 'Labbai',
    education: 'B.A English',
    courses: ['Police-PC', 'Police-S.I'],
    course: 'Police-PC, Police-S.I',
    feesTotal: 26000,
    feesPaid: 26000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '9, Mosque Street, Madurai',
    mobile1: '9845567890',
    mobile2: '9745567890',
    fatherNumber: '9645567890',
    motherNumber: '9545567890',
    email: 'eshwar.s@gmail.com',
    bloodGroup: 'AB+',
    aadhar: '234567890123',
    examRegisterNumber: 'POL2026005',
    hostel: 'ROOM H4',
    hostelFee: 6000,
    hostelPaid: 6000,
    ncc: 'A',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-05',
    height: '178 cm',
    weight: '72 kg',
    profileImage: '',
    referredFrom: ['News Paper', 'Youtube'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'STU0001342',
    name: 'S.MATHAN KUMAR',
    fatherName: 'S. Selvam',
    fatherOccupation: 'Farmer',
    motherName: 'S. Karpagam',
    dob: '2004-10-15',
    community: 'BC',
    subCaste: 'Vellalar',
    education: 'HSC',
    courses: ['Police-PC'],
    course: 'Police-PC',
    feesTotal: 25000,
    feesPaid: 15000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '12, South Street, Madurai',
    mobile1: '9845678901',
    mobile2: '',
    fatherNumber: '9645678901',
    motherNumber: '9545678901',
    email: 'mathan.kumar@gmail.com',
    bloodGroup: 'B+',
    aadhar: '345678901234',
    examRegisterNumber: 'POL2026042',
    hostel: 'ROOM H1',
    hostelFee: 6000,
    hostelPaid: 6000,
    ncc: 'No',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-05',
    height: '173 cm',
    weight: '70 kg',
    profileImage: '',
    referredFrom: ['Friend'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'STU0001343',
    name: 'R.KARUPPA SAMY',
    fatherName: 'K. Ramar',
    fatherOccupation: 'Coolie',
    motherName: 'R. Pechiammal',
    dob: '2005-04-20',
    community: 'MBC',
    subCaste: 'Maravar',
    education: 'HSC',
    courses: ['Police-PC'],
    course: 'Police-PC',
    feesTotal: 25000,
    feesPaid: 12000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '45, West Street, Dindigul',
    mobile1: '9845789012',
    mobile2: '',
    fatherNumber: '9645789012',
    motherNumber: '9545789012',
    email: 'karuppasamy.r@gmail.com',
    bloodGroup: 'O+',
    aadhar: '456789012345',
    examRegisterNumber: 'POL2026043',
    hostel: 'No',
    hostelFee: 0,
    hostelPaid: 0,
    ncc: 'No',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-06',
    height: '170 cm',
    weight: '65 kg',
    profileImage: '',
    referredFrom: ['TV'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'STU0001344',
    name: 'S.RAHUL MADAVAN',
    fatherName: 'M. Sundar',
    fatherOccupation: 'Business',
    motherName: 'S. Valli',
    dob: '2004-12-05',
    community: 'BC',
    subCaste: 'Kallar',
    education: 'B.Com',
    courses: ['Police-PC', 'Police-S.I'],
    course: 'Police-PC, Police-S.I',
    feesTotal: 30000,
    feesPaid: 20000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '88, VOC Street, Trichy',
    mobile1: '9845890123',
    mobile2: '',
    fatherNumber: '9645890123',
    motherNumber: '9545890123',
    email: 'rahul.madavan@gmail.com',
    bloodGroup: 'A+',
    aadhar: '567890123456',
    examRegisterNumber: 'POL2026044',
    hostel: 'ROOM H2',
    hostelFee: 6000,
    hostelPaid: 4000,
    ncc: 'A',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-07',
    height: '175 cm',
    weight: '72 kg',
    profileImage: '',
    referredFrom: ['Friend'],
    gender: 'Male',
    status: 'Active'
  },
  {
    id: 'STU0001345',
    name: 'S.YONA',
    fatherName: 'P. Samuel',
    fatherOccupation: 'Driver',
    motherName: 'S. Mary',
    dob: '2005-08-18',
    community: 'BC',
    subCaste: 'Christian Nadar',
    education: 'HSC',
    courses: ['Police-PC'],
    course: 'Police-PC',
    feesTotal: 25000,
    feesPaid: 15000,
    prescribsName: 'Self',
    prescribsNumber: '',
    address: '14, East Street, Salem',
    mobile1: '9845901234',
    mobile2: '',
    fatherNumber: '9645901234',
    motherNumber: '9545901234',
    email: 'yona.s@gmail.com',
    bloodGroup: 'AB+',
    aadhar: '678901234567',
    hostel: 'No',
    hostelFee: 0,
    hostelPaid: 0,
    ncc: 'No',
    exArmy: 'No',
    sportsQuota: 'No',
    sportsQuotaDetails: '',
    dateJoined: '2026-06-08',
    height: '168 cm',
    weight: '60 kg',
    profileImage: '',
    referredFrom: ['Youtube'],
    gender: 'Female',
    status: 'Active'
  }
];

const initialStaff = [
  { id: 'MUK000001', name: 'Dr. S. K. Rajan', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', department: 'Biology', role: 'Head Professor', salary: 75000, dateJoined: '2022-06-01', address: '1/44, Main Road, Anna Nagar, Madurai', city: 'Madurai', state: 'Tamilnadu', zip: '625020', experience: '15 Years', email: 'skrajan.bio@gmail.com', mobile: '9845123456' },
  { id: 'MUK000002', name: 'Prof. V. Ramanujam', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', department: 'Mathematics', role: 'Senior Lecturer', salary: 70000, dateJoined: '2022-08-15', address: '2/105, Nehru Street, Trichy', city: 'Trichy', state: 'Tamilnadu', zip: '620002', experience: '12 Years', email: 'vraman.maths@gmail.com', mobile: '9745123456' },
  { id: 'MUK000003', name: 'Mrs. T. Meera', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', department: 'Chemistry', role: 'Assistant Professor', salary: 55000, dateJoined: '2023-01-10', address: '5/92, Gandhi Nagar, Dindigul', city: 'Dindigul', state: 'Tamilnadu', zip: '624001', experience: '5 Years', email: 'meera.chem@gmail.com', mobile: '9445123456' },
  { id: 'MUK000004', name: 'Mr. K. Selvam', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', department: 'Physics', role: 'Senior Professor', salary: 68000, dateJoined: '2022-10-01', address: '8/12, VOC Nagar, Salem', city: 'Salem', state: 'Tamilnadu', zip: '636003', experience: '10 Years', email: 'selvam.phy@gmail.com', mobile: '9345123456' },
  { id: 'MUK000005', name: 'Ms. R. Abirami', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', department: 'Administration', role: 'Admin Coordinator', salary: 40000, dateJoined: '2023-05-20', address: '4/145, Mahan Colony, Siluvathur (Po), Dindigul', city: 'Dindigul', state: 'Tamilnadu', zip: '624005', experience: 'Steno & Typist', email: 'abirami.admin@gmail.com', mobile: '9159520765' }
];

const initialMaterials = [
  { id: 'MAT-001', name: 'NEET Biology Crash Course Guide', quantity: 120, version: 'Vol. 1 - 2026', price: 650, images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300', 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=300', 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300'], salesCount: 45 },
  { id: 'MAT-002', name: 'JEE Advanced Physics Problem Set', quantity: 80, version: 'Part 2', price: 800, images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=300', 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=300'], salesCount: 22 },
  { id: 'MAT-003', name: 'Foundation Mathematics Work Book', quantity: 150, version: 'Class 10 - Ed 3', price: 450, images: ['https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300', 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=300', 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=300'], salesCount: 60 }
];

const initialExams = [
  {
    id: 'EXAM-001',
    course: 'NEET Prep',
    examName: 'NEET 2026 Crash Course Test',
    subject: 'Biology',
    testPart: 'Mock Test 1',
    testName: 'Human Physiology',
    eachMark: 4,
    duration: 180,
    negativeMark: 1,
    noOfQuestions: 4,
    status: 'Active',
    allowStudents: true,
    questions: [
      { question: 'Which organ produces bile?', options: ['Liver', 'Pancreas', 'Gall bladder', 'Stomach'], answer: 'Liver' },
      { question: 'What is the basic functional unit of the human kidney?', options: ['Nephron', 'Neuron', 'Henle\'s loop', 'Bowman\'s capsule'], answer: 'Nephron' },
      { question: 'What is the average pH of human arterial blood?', options: ['7.4', '7.0', '6.8', '8.0'], answer: '7.4' },
      { question: 'Where does most chemical digestion take place?', options: ['Small intestine', 'Stomach', 'Large intestine', 'Mouth'], answer: 'Small intestine' }
    ]
  },
  {
    id: 'EXAM-002',
    course: 'JEE Prep',
    examName: 'JEE Main Physics Mock',
    subject: 'Physics',
    testPart: 'Unit Test 3',
    testName: 'Rotational Mechanics',
    eachMark: 4,
    duration: 120,
    negativeMark: 1,
    noOfQuestions: 3,
    status: 'Active',
    allowStudents: false,
    questions: [
      { question: 'What is the SI unit of moment of inertia?', options: ['kg m²', 'kg/m²', 'N m', 'kg m/s'], answer: 'kg m²' },
      { question: 'A solid sphere and a hollow cylinder have the same mass and radius. Which has a larger moment of inertia?', options: ['Hollow cylinder', 'Solid sphere', 'Both are same', 'Depends on angular speed'], answer: 'Hollow cylinder' },
      { question: 'What is the rate of change of angular momentum equal to?', options: ['Torque', 'Force', 'Kinetic energy', 'Power'], answer: 'Torque' }
    ]
  }
];

const initialFeesPayments = [
  { id: 'INV-2001', date: '2026-06-01', studentId: 'MA2026-001', studentName: 'Aravind Adithya', course: 'NEET Prep', type: 'Tuition', amount: 35000, totalFees: 45000, advance: 35000, balance: 10000 },
  { id: 'INV-2002', date: '2026-06-02', studentId: 'MA2026-002', studentName: 'Bhavani Jayam', course: 'NEET Prep', type: 'Tuition', amount: 45000, totalFees: 45000, advance: 45000, balance: 0 },
  { id: 'INV-2003', date: '2026-06-03', studentId: 'MA2026-003', studentName: 'Chandra Prakash', course: 'NEET Prep', type: 'Tuition', amount: 15000, totalFees: 45000, advance: 15000, balance: 30000 },
  { id: 'INV-2004', date: '2026-06-04', studentId: 'MA2026-005', studentName: 'Eshwar S.', course: 'NEET Prep', type: 'Tuition', amount: 30000, totalFees: 45000, advance: 30000, balance: 15000 },
  { id: 'INV-2005', date: '2026-06-05', studentId: 'STU0001342', studentName: 'S.MATHAN KUMAR', course: 'JEE Prep', type: 'Tuition', amount: 50000, totalFees: 50000, advance: 50000, balance: 0 },
  { id: 'INV-2006', date: '2026-06-06', studentId: 'STU0001345', studentName: 'S.YONA', course: 'Foundation', type: 'Tuition', amount: 12000, totalFees: 30000, advance: 12000, balance: 18000 }
];

const initialHostelPayments = [
  { id: 'HINV-3001', date: '2026-06-01', studentId: 'MA2026-001', studentName: 'Aravind Adithya', amount: 6000, totalFees: 6000, status: 'Paid' },
  { id: 'HINV-3002', date: '2026-06-02', studentId: 'MA2026-003', studentName: 'Chandra Prakash', amount: 2000, totalFees: 6000, status: 'Partial' },
  { id: 'HINV-3003', date: '2026-06-05', studentId: 'MA2026-005', studentName: 'Eshwar S.', amount: 6000, totalFees: 6000, status: 'Paid' },
  { id: 'HINV-3004', date: '2026-06-06', studentId: 'STU0001342', studentName: 'S.MATHAN KUMAR', amount: 4000, totalFees: 6000, status: 'Partial' },
  { id: 'HINV-3005', date: '2026-06-07', studentId: 'STU0001344', studentName: 'S.RAHUL MADAVAN', amount: 6000, totalFees: 6000, status: 'Paid' }
];

const initialMaterialSales = [
  { id: 'INV-1001', date: '2026-06-01', materialId: 'MAT-001', materialName: 'NEET Biology Crash Course Guide', quantity: 2, price: 650, total: 1300, studentId: 'MA2026-001', studentName: 'Aravind Adithya' },
  { id: 'INV-1003', date: '2026-06-10', materialId: 'MAT-002', materialName: 'JEE Advanced Physics Problem Set', quantity: 1, price: 800, total: 800, studentId: 'STU0001342', studentName: 'S.MATHAN KUMAR' },
  { id: 'INV-1004', date: '2026-06-12', materialId: 'MAT-001', materialName: 'NEET Biology Crash Course Guide', quantity: 3, price: 650, total: 1950, studentId: 'MA2026-005', studentName: 'Eshwar S.' }
];

const initialExamResults = [
  { studentId: 'MA2026-001', studentName: 'Aravind Adithya', examId: 'EXAM-001', examName: 'NEET 2026 Crash Course Test', marksObtained: 12, totalMarks: 16, percentage: 75, date: '2026-06-12' },
  { studentId: 'MA2026-002', studentName: 'Bhavani Jayam', examId: 'EXAM-001', examName: 'NEET 2026 Crash Course Test', marksObtained: 16, totalMarks: 16, percentage: 100, date: '2026-06-12' },
  { studentId: 'MA2026-004', studentName: 'Dhivya V.', examId: 'EXAM-001', examName: 'NEET 2026 Crash Course Test', marksObtained: 8, totalMarks: 16, percentage: 50, date: '2026-06-13' },
  { studentId: 'STU0001342', studentName: 'S.MATHAN KUMAR', examId: 'EXAM-002', examName: 'JEE Main Physics Mock', marksObtained: 8, totalMarks: 12, percentage: 66.7, date: '2026-06-10' },
  { studentId: 'STU0001344', studentName: 'S.RAHUL MADAVAN', examId: 'EXAM-002', examName: 'JEE Main Physics Mock', marksObtained: 12, totalMarks: 12, percentage: 100, date: '2026-06-11' }
];

const initialAttendance = [
  { date: '2026-06-13', session: 'Morning', studentId: 'MA2026-001', status: true },
  { date: '2026-06-13', session: 'Morning', studentId: 'MA2026-002', status: true },
  { date: '2026-06-13', session: 'Morning', studentId: 'MA2026-003', status: false },
  { date: '2026-06-13', session: 'Morning', studentId: 'MA2026-004', status: true },
  { date: '2026-06-13', session: 'Morning', studentId: 'MA2026-005', status: true },
  { date: '2026-06-13', session: 'Afternoon', studentId: 'MA2026-001', status: true },
  { date: '2026-06-13', session: 'Afternoon', studentId: 'MA2026-002', status: true },
  { date: '2026-06-13', session: 'Afternoon', studentId: 'MA2026-003', status: true },
  { date: '2026-06-13', session: 'Evening', studentId: 'MA2026-001', status: false },
  { date: '2026-06-13', session: 'Evening', studentId: 'MA2026-002', status: true },
  
  { date: '2026-06-14', session: 'Morning', studentId: 'MA2026-001', status: true },
  { date: '2026-06-14', session: 'Morning', studentId: 'MA2026-002', status: true },
  { date: '2026-06-14', session: 'Morning', studentId: 'MA2026-003', status: true }
];

async function main() {
  console.log('Clearing database tables...');
  await prisma.attendance.deleteMany();
  await prisma.feesPayment.deleteMany();
  await prisma.hostelPayment.deleteMany();
  await prisma.materialSale.deleteMany();
  await prisma.examResult.deleteMany();
  await prisma.question.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.material.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.student.deleteMany();

  console.log('Seeding Students...');
  for (const s of initialStudents) {
    await prisma.student.create({ data: s });
  }

  console.log('Seeding Staff...');
  for (const st of initialStaff) {
    await prisma.staff.create({ data: st });
  }

  console.log('Seeding Materials...');
  for (const m of initialMaterials) {
    await prisma.material.create({ data: m });
  }

  console.log('Seeding Exams and Questions...');
  for (const ex of initialExams) {
    const { questions, ...examData } = ex;
    await prisma.exam.create({
      data: {
        ...examData,
        questions: {
          create: questions
        }
      }
    });
  }

  console.log('Seeding Fees Payments...');
  for (const fp of initialFeesPayments) {
    await prisma.feesPayment.create({ data: fp });
  }

  console.log('Seeding Hostel Payments...');
  for (const hp of initialHostelPayments) {
    await prisma.hostelPayment.create({ data: hp });
  }

  console.log('Seeding Material Sales...');
  for (const ms of initialMaterialSales) {
    await prisma.materialSale.create({ data: ms });
  }

  console.log('Seeding Exam Results...');
  for (const er of initialExamResults) {
    await prisma.examResult.create({ data: er });
  }

  console.log('Seeding Attendance records...');
  for (const att of initialAttendance) {
    // Only seed if student exists to prevent errors
    const studentExists = await prisma.student.findUnique({
      where: { id: att.studentId }
    });
    if (studentExists) {
      await prisma.attendance.create({ data: att });
    }
  }

  console.log('Seeding Admin User...');
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@mukilam.com' },
    update: {},
    create: {
      name: 'Academy Administrator',
      email: 'admin@mukilam.com',
      password: adminPasswordHash,
      role: 'Admin'
    }
  });

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
