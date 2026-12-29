import prisma from '../config/db.js';

const ACADEMY_TIME_ZONE = 'Asia/Kolkata';
const ALLOWED_LEAVE_TYPES = new Set(['Sick', 'Personal', 'Family', 'Emergency', 'Other']);

const DEFAULT_LEAVE_POLICY = {
  id: null,
  title: 'Academy Leave Policy / விடுப்பு விதிமுறைகள்',
  content: [
    '1. Students must apply for leave on or before the leave start date with a clear and genuine reason (in Tamil or English).',
    '2. Leave is considered valid only after Administrator approval. Please check your portal for status or remarks.',
    '3. For medical or urgent emergencies lasting more than 2 days, parents may be asked to contact the Academy Office.',
    '',
    '1. மாணவர்கள் விடுப்பு எடுப்பதற்கு முன் அல்லது அன்றைய தினம் தகுந்த காரணத்தை (தமிழ் அல்லது ஆங்கிலத்தில்) தெளிவாகக் குறிப்பிட்டு விண்ணப்பிக்க வேண்டும்.',
    '2. நிர்வாகத்தின் ஒப்புதல் (Approved) பெற்ற பிறகே விடுப்பு ஏற்றுக்கொள்ளப்படும். நிராகரிக்கப்பட்டால் அதற்கான காரணத்தை போர்ட்டலில் பார்க்கலாம்.',
    '3. 2 நாட்களுக்கு மேல் மருத்துவம் அல்லது அவசர விடுப்பு தேவைப்பட்டால் பெற்றோர் அலுவலகத்தைத் தொடர்பு கொள்ள வேண்டும்.'
  ].join('\n'),
  updatedBy: null,
  updatedAt: null,
  isDefault: true
};

const getTodayIstString = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: ACADEMY_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());

const parseCalendarDateUtcMs = (dateStr) => {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() + 1 !== m ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return utcMs;
};

// Get academy leave policy
export const getLeavePolicy = async (req, res, next) => {
  try {
    const policy = await prisma.leavePolicy.findFirst({
      orderBy: { id: 'asc' }
    });
    if (!policy) {
      return res.json(DEFAULT_LEAVE_POLICY);
    }
    res.json({ ...policy, isDefault: false });
  } catch (error) {
    next(error);
  }
};

// Create or update academy leave policy (Admin / Staff only)
export const upsertLeavePolicy = async (req, res, next) => {
  try {
    if (req.user?.role === 'Student') {
      return res.status(403).json({ error: 'Only administrators or staff can update the leave policy.' });
    }

    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';

    if (!title || !content) {
      return res.status(400).json({ error: 'Policy title and content are required.' });
    }

    const existing = await prisma.leavePolicy.findFirst({
      orderBy: { id: 'asc' }
    });

    const saved = existing
      ? await prisma.leavePolicy.update({
          where: { id: existing.id },
          data: {
            title,
            content,
            updatedBy: req.user?.name || 'Admin'
          }
        })
      : await prisma.leavePolicy.create({
          data: {
            title,
            content,
            updatedBy: req.user?.name || 'Admin'
          }
        });

    res.json({ ...saved, isDefault: false });
  } catch (error) {
    next(error);
  }
};

// List leave requests (Student sees own requests; Admin/Staff sees all)
export const getLeaveRequests = async (req, res, next) => {
  try {
    if (req.user?.role === 'Student') {
      const myLeaves = await prisma.leaveRequest.findMany({
        where: { studentId: req.user.id },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
      });
      return res.json(myLeaves);
    }

    const allLeaves = await prisma.leaveRequest.findMany({
      include: {
        student: {
          select: {
            course: true,
            mobile1: true,
            fatherNumber: true,
            profileImage: true
          }
        }
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
    });

    res.json(allLeaves);
  } catch (error) {
    next(error);
  }
};

// Student submits a new leave request
export const createLeaveRequest = async (req, res, next) => {
  try {
    const isStudent = req.user?.role === 'Student';
    const targetStudentId = isStudent ? req.user.id : req.body.studentId;

    if (!targetStudentId) {
      return res.status(400).json({ error: 'Student ID is required.' });
    }

    const fromDate = typeof req.body.fromDate === 'string' ? req.body.fromDate.trim() : '';
    const toDate = typeof req.body.toDate === 'string' ? req.body.toDate.trim() : '';
    const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
    const rawLeaveType = typeof req.body.leaveType === 'string' ? req.body.leaveType.trim() : 'Personal';
    const leaveType = ALLOWED_LEAVE_TYPES.has(rawLeaveType) ? rawLeaveType : 'Personal';

    const fromUtcMs = parseCalendarDateUtcMs(fromDate);
    const toUtcMs = parseCalendarDateUtcMs(toDate);

    if (fromUtcMs === null || toUtcMs === null) {
      return res.status(400).json({ error: 'Please select valid From and To dates.' });
    }

    const todayStr = getTodayIstString();
    if (fromDate < todayStr) {
      return res.status(400).json({ error: 'Leave can only be applied from today onwards.' });
    }

    if (toUtcMs < fromUtcMs) {
      return res.status(400).json({ error: 'To Date cannot be earlier than From Date.' });
    }

    if (reason.length < 5) {
      return res.status(400).json({ error: 'Please enter a valid leave reason (at least 5 characters).' });
    }

    const student = await prisma.student.findUnique({
      where: { id: targetStudentId },
      select: { id: true, name: true, studentClass: true }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    // Prevent overlapping Pending or Approved leave applications
    const overlapping = await prisma.leaveRequest.findFirst({
      where: {
        studentId: student.id,
        status: { in: ['Pending', 'Approved'] },
        fromDate: { lte: toDate },
        toDate: { gte: fromDate }
      }
    });

    if (overlapping) {
      return res.status(409).json({
        error: `You already have a ${overlapping.status.toLowerCase()} leave request covering ${overlapping.fromDate} to ${overlapping.toDate}.`
      });
    }

    const totalDays = Math.round((toUtcMs - fromUtcMs) / 86400000) + 1;

    const created = await prisma.leaveRequest.create({
      data: {
        studentId: student.id,
        studentName: student.name,
        studentClass: student.studentClass || null,
        fromDate,
        toDate,
        totalDays,
        leaveType,
        reason,
        status: 'Pending'
      },
      include: {
        student: {
          select: {
            course: true,
            mobile1: true,
            fatherNumber: true,
            profileImage: true
          }
        }
      }
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

// Admin / Staff approves or rejects a leave request
export const reviewLeaveRequest = async (req, res, next) => {
  try {
    if (req.user?.role === 'Student') {
      return res.status(403).json({ error: 'Only administrators or staff can review leave requests.' });
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid leave request ID.' });
    }

    const status = typeof req.body.status === 'string' ? req.body.status.trim() : '';
    const adminRemark = typeof req.body.adminRemark === 'string' ? req.body.adminRemark.trim() : '';

    if (status !== 'Approved' && status !== 'Rejected') {
      return res.status(400).json({ error: 'Status must be either Approved or Rejected.' });
    }

    if (status === 'Rejected' && !adminRemark) {
      return res.status(400).json({ error: 'Please provide a rejection reason.' });
    }

    const existing = await prisma.leaveRequest.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Leave request not found.' });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status,
        adminRemark: adminRemark || null,
        reviewedBy: req.user?.name || 'Admin',
        reviewedAt: new Date()
      },
      include: {
        student: {
          select: {
            course: true,
            mobile1: true,
            fatherNumber: true,
            profileImage: true
          }
        }
      }
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// Cancel a pending leave request (student can cancel own pending; admin can delete any)
export const deleteLeaveRequest = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid leave request ID.' });
    }

    const existing = await prisma.leaveRequest.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Leave request not found.' });
    }

    if (req.user?.role === 'Student') {
      if (existing.studentId !== req.user.id) {
        return res.status(403).json({ error: 'You can only cancel your own leave requests.' });
      }
      if (existing.status !== 'Pending') {
        return res.status(400).json({ error: 'Only pending leave requests can be cancelled.' });
      }
    }

    await prisma.leaveRequest.delete({ where: { id } });
    res.json({ success: true, message: 'Leave request deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

