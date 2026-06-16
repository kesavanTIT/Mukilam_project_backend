import prisma from '../config/db.js';

export const getAllStudents = async (req, res, next) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: { id: 'asc' }
    });
    res.json(students);
  } catch (error) {
    next(error);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    const stu = req.body;
    const lastStudent = await prisma.student.findFirst({
      orderBy: { id: 'desc' }
    });
    let nextNum = 1;
    if (lastStudent) {
      const match = lastStudent.id.match(/\d+/);
      if (match) {
        nextNum = parseInt(match[0], 10) + 1;
      }
    }
    const padding = String(nextNum).padStart(3, '0');
    const newId = stu.id || `MA2026-${padding}`;
    const isHostelBoarder = stu.hostel && stu.hostel !== 'No';

    const feesPaid = Number(stu.feesPaid || 0);
    const feesTotal = Number(stu.feesTotal || 0);
    const hostelFee = isHostelBoarder ? (Number(stu.hostelFee) || 6000) : 0;
    const hostelPaid = isHostelBoarder ? Number(stu.hostelPaid || 0) : 0;

    // Create the student
    const newStu = await prisma.student.create({
      data: {
        id: newId,
        name: stu.name,
        fatherName: stu.fatherName,
        fatherOccupation: stu.fatherOccupation,
        motherName: stu.motherName,
        dob: stu.dob,
        community: stu.community,
        subCaste: stu.subCaste,
        education: stu.education,
        courses: stu.courses || [],
        course: stu.course || (stu.courses ? stu.courses.join(', ') : ''),
        feesTotal: feesTotal,
        feesPaid: feesPaid,
        prescribsName: stu.prescribsName || null,
        prescribsNumber: stu.prescribsNumber || null,
        address: stu.address,
        mobile1: stu.mobile1,
        mobile2: stu.mobile2 || null,
        fatherNumber: stu.fatherNumber,
        motherNumber: stu.motherNumber,
        email: stu.email || null,
        bloodGroup: stu.bloodGroup,
        aadhar: stu.aadhar,
        examRegisterNumber: stu.examRegisterNumber || null,
        hostel: stu.hostel || 'No',
        hostelFee: hostelFee,
        hostelPaid: hostelPaid,
        ncc: stu.ncc || 'No',
        exArmy: stu.exArmy || 'No',
        sportsQuota: stu.sportsQuota || 'No',
        sportsQuotaDetails: stu.sportsQuotaDetails || null,
        dateJoined: stu.dateJoined || new Date().toISOString().split('T')[0],
        height: stu.height,
        weight: stu.weight,
        profileImage: stu.profileImage || null,
        referredFrom: stu.referredFrom || [],
        gender: stu.gender,
        status: stu.status || 'Active'
      }
    });

    // Track payment invoice if fee is paid at registration
    if (feesPaid > 0) {
      const feesCount = await prisma.feesPayment.count();
      const invId = `INV-${2001 + feesCount}`;
      await prisma.feesPayment.create({
        data: {
          id: invId,
          date: new Date().toISOString().split('T')[0],
          studentId: newId,
          studentName: newStu.name,
          course: newStu.course,
          type: 'Tuition',
          amount: feesPaid,
          totalFees: feesTotal,
          advance: feesPaid,
          balance: feesTotal - feesPaid
        }
      });
    }

    // Track hostel payment if boarder and hostel fee paid
    if (isHostelBoarder && hostelPaid > 0) {
      const hostelCount = await prisma.hostelPayment.count();
      const hInvId = `HINV-${3001 + hostelCount}`;
      await prisma.hostelPayment.create({
        data: {
          id: hInvId,
          date: new Date().toISOString().split('T')[0],
          studentId: newId,
          studentName: newStu.name,
          amount: hostelPaid,
          totalFees: hostelFee,
          status: hostelPaid >= hostelFee ? 'Paid' : 'Partial'
        }
      });
    }

    res.status(201).json(newStu);
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const stu = req.body;
    
    // Check if student exists
    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const merged = { ...existing, ...stu };
    const isHostelBoarder = merged.hostel && merged.hostel !== 'No';
    const hostelFee = isHostelBoarder ? (Number(merged.hostelFee) || existing.hostelFee || 6000) : 0;
    const hostelPaid = isHostelBoarder ? Number(merged.hostelPaid || 0) : 0;

    const updated = await prisma.student.update({
      where: { id },
      data: {
        name: stu.name !== undefined ? stu.name : existing.name,
        fatherName: stu.fatherName !== undefined ? stu.fatherName : existing.fatherName,
        fatherOccupation: stu.fatherOccupation !== undefined ? stu.fatherOccupation : existing.fatherOccupation,
        motherName: stu.motherName !== undefined ? stu.motherName : existing.motherName,
        dob: stu.dob !== undefined ? stu.dob : existing.dob,
        community: stu.community !== undefined ? stu.community : existing.community,
        subCaste: stu.subCaste !== undefined ? stu.subCaste : existing.subCaste,
        education: stu.education !== undefined ? stu.education : existing.education,
        courses: stu.courses !== undefined ? stu.courses : existing.courses,
        course: stu.course !== undefined ? stu.course : (stu.courses ? stu.courses.join(', ') : existing.course),
        feesTotal: stu.feesTotal !== undefined ? Number(stu.feesTotal) : existing.feesTotal,
        feesPaid: stu.feesPaid !== undefined ? Number(stu.feesPaid) : existing.feesPaid,
        prescribsName: stu.prescribsName !== undefined ? stu.prescribsName : existing.prescribsName,
        prescribsNumber: stu.prescribsNumber !== undefined ? stu.prescribsNumber : existing.prescribsNumber,
        address: stu.address !== undefined ? stu.address : existing.address,
        mobile1: stu.mobile1 !== undefined ? stu.mobile1 : existing.mobile1,
        mobile2: stu.mobile2 !== undefined ? stu.mobile2 : existing.mobile2,
        fatherNumber: stu.fatherNumber !== undefined ? stu.fatherNumber : existing.fatherNumber,
        motherNumber: stu.motherNumber !== undefined ? stu.motherNumber : existing.motherNumber,
        email: stu.email !== undefined ? stu.email : existing.email,
        bloodGroup: stu.bloodGroup !== undefined ? stu.bloodGroup : existing.bloodGroup,
        aadhar: stu.aadhar !== undefined ? stu.aadhar : existing.aadhar,
        examRegisterNumber: stu.examRegisterNumber !== undefined ? stu.examRegisterNumber : existing.examRegisterNumber,
        hostel: stu.hostel !== undefined ? stu.hostel : existing.hostel,
        hostelFee: hostelFee,
        hostelPaid: hostelPaid,
        ncc: stu.ncc !== undefined ? stu.ncc : existing.ncc,
        exArmy: stu.exArmy !== undefined ? stu.exArmy : existing.exArmy,
        sportsQuota: stu.sportsQuota !== undefined ? stu.sportsQuota : existing.sportsQuota,
        sportsQuotaDetails: stu.sportsQuotaDetails !== undefined ? stu.sportsQuotaDetails : existing.sportsQuotaDetails,
        dateJoined: stu.dateJoined !== undefined ? stu.dateJoined : existing.dateJoined,
        height: stu.height !== undefined ? stu.height : existing.height,
        weight: stu.weight !== undefined ? stu.weight : existing.weight,
        profileImage: stu.profileImage !== undefined ? stu.profileImage : existing.profileImage,
        referredFrom: stu.referredFrom !== undefined ? stu.referredFrom : existing.referredFrom,
        gender: stu.gender !== undefined ? stu.gender : existing.gender,
        status: stu.status !== undefined ? stu.status : existing.status
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const toggleStudentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const newStatus = existing.status === 'Active' ? 'Inactive' : 'Active';
    const updated = await prisma.student.update({
      where: { id },
      data: { status: newStatus }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const payTuition = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, customTotal, customPaid } = req.body;

    if (amount === undefined || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Invalid payment amount' });
    }

    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const paymentAmount = Number(amount);
    const baseTotal = customTotal !== undefined && customTotal !== null ? Number(customTotal) : student.feesTotal;
    const basePaid = customPaid !== undefined && customPaid !== null ? Number(customPaid) : student.feesPaid;
    const newPaid = Math.min(baseTotal, basePaid + paymentAmount);
    
    // Update student paid amount
    const updatedStudent = await prisma.student.update({
      where: { id },
      data: { 
        feesTotal: baseTotal,
        feesPaid: newPaid 
      }
    });

    // Generate Invoice
    const feesCount = await prisma.feesPayment.count();
    const invId = `INV-${2001 + feesCount}`;
    const invoice = await prisma.feesPayment.create({
      data: {
        id: invId,
        date: new Date().toISOString().split('T')[0],
        studentId: id,
        studentName: student.name,
        course: student.course,
        type: 'Tuition',
        amount: paymentAmount,
        totalFees: baseTotal,
        advance: newPaid,
        balance: baseTotal - newPaid
      }
    });

    res.json({ student: updatedStudent, invoice });
  } catch (error) {
    next(error);
  }
};

export const payHostel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, customTotal, customPaid } = req.body;

    if (amount === undefined || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Invalid payment amount' });
    }

    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const paymentAmount = Number(amount);
    const baseTotal = customTotal !== undefined && customTotal !== null ? Number(customTotal) : (student.hostelFee || 6000);
    const basePaid = customPaid !== undefined && customPaid !== null ? Number(customPaid) : student.hostelPaid;
    const newPaid = Math.min(baseTotal, basePaid + paymentAmount);
    const status = newPaid >= baseTotal ? 'Paid' : 'Partial';

    // Update student hostel payment tracking
    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        hostelFee: baseTotal,
        hostelPaid: newPaid
      }
    });

    // Generate Hostel Invoice
    const hostelCount = await prisma.hostelPayment.count();
    const hInvId = `HINV-${3001 + hostelCount}`;
    const invoice = await prisma.hostelPayment.create({
      data: {
        id: hInvId,
        date: new Date().toISOString().split('T')[0],
        studentId: id,
        studentName: student.name,
        amount: paymentAmount,
        totalFees: baseTotal,
        status
      }
    });

    res.json({ student: updatedStudent, invoice });
  } catch (error) {
    next(error);
  }
};
