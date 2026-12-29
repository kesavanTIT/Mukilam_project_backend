import prisma from '../config/db.js';

const OPEN_BEFORE_MINUTES = 10;

const parseScheduledAt = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid scheduledAt date/time');
  }
  return parsed;
};

const isExamLockedForStudent = (exam, now = new Date()) => {
  if (!exam?.scheduledAt) return false;
  const openAtMs = new Date(exam.scheduledAt).getTime() - OPEN_BEFORE_MINUTES * 60 * 1000;
  return now.getTime() < openAtMs;
};

const normalizeExcludedStudentIds = (value) => {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((id) => String(id).trim()).filter(Boolean))];
};

// Get all exams with nested questions and results
export const getAllExams = async (req, res, next) => {
  try {
    const now = new Date();
    res.setHeader('X-Server-Time', now.toISOString());

    const exams = await prisma.exam.findMany({
      include: {
        questions: true,
        results: true
      },
      orderBy: { id: 'asc' }
    });

    if (req.user?.role === 'Student') {
      const studentId = req.user.id;
      const sanitizedExams = exams
        .filter((exam) => {
          const isExcluded = (exam.excludedStudentIds || []).includes(studentId);
          if (!isExcluded) return true;
          // Preserve exams the student already completed so past scorecards stay intact
          return (exam.results || []).some((r) => r.studentId === studentId);
        })
        .map((exam) =>
          isExamLockedForStudent(exam, now) ? { ...exam, questions: [] } : exam
        );
      return res.json(sanitizedExams);
    }

    res.json(exams);
  } catch (error) {
    next(error);
  }
};

// Create a new exam blueprint
export const createExam = async (req, res, next) => {
  try {
    const ex = req.body;
    let scheduledAt = null;
    try {
      const parsed = parseScheduledAt(ex.scheduledAt);
      scheduledAt = parsed === undefined ? null : parsed;
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    const allExams = await prisma.exam.findMany({ select: { id: true } });
    let maxNum = 0;
    for (const exRec of allExams) {
      if (exRec.id.startsWith('EXAM-')) {
        const num = parseInt(exRec.id.split('-')[1], 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    }
    const padding = String(maxNum + 1).padStart(3, '0');
    const newId = ex.id || `EXAM-${padding}`;
    const excludedStudentIds = normalizeExcludedStudentIds(ex.excludedStudentIds) ?? [];

    const newExam = await prisma.exam.create({
      data: {
        id: newId,
        course: Array.isArray(ex.course) ? ex.course.join(', ') : (ex.course || ''),
        examName: ex.examName,
        subject: ex.subject,
        testPart: ex.testPart,
        testName: ex.testName,
        eachMark: Number(ex.eachMark || 1),
        duration: Number(ex.duration || 0),
        negativeMark: Number(ex.negativeMark || 0),
        noOfQuestions: Number(ex.noOfQuestions || 0),
        status: ex.status || 'Active',
        allowStudents: ex.allowStudents !== undefined ? Boolean(ex.allowStudents) : true,
        examMode: ex.examMode || 'Standard',
        pdfUrl: ex.pdfUrl || null,
        scheduledAt,
        excludedStudentIds,
        questions: {
          create: ex.examMode === 'PDF' 
            ? Array.from({ length: Number(ex.noOfQuestions || 0) }).map((_, idx) => ({
                question: `Question ${idx + 1}`,
                questionUrl: null,
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                optionsUrls: [],
                answer: (ex.pdfAnswers && ex.pdfAnswers[idx]) || 'Option A'
              }))
            : []
        }
      },
      include: {
        questions: true,
        results: true
      }
    });
    res.status(201).json(newExam);
  } catch (error) {
    console.error('[createExam Error]', error);
    next(error);
  }
};

// Update exam details
export const updateExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const ex = req.body;

    const existing = await prisma.exam.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    let scheduledAt = existing.scheduledAt;
    try {
      const parsed = parseScheduledAt(ex.scheduledAt);
      if (parsed !== undefined) {
        scheduledAt = parsed;
      }
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    const parsedExcluded = normalizeExcludedStudentIds(ex.excludedStudentIds);
    const excludedStudentIds = parsedExcluded !== undefined ? parsedExcluded : existing.excludedStudentIds;

    if (ex.examMode === 'PDF' && ex.pdfAnswers) {
      await prisma.question.deleteMany({ where: { examId: id } });
      await prisma.question.createMany({
        data: ex.pdfAnswers.map((ans, idx) => ({
          examId: id,
          question: `Question ${idx + 1}`,
          questionUrl: null,
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          optionsUrls: [],
          answer: ans
        }))
      });
    }

    const updated = await prisma.exam.update({
      where: { id },
      data: {
        course: ex.course !== undefined ? (Array.isArray(ex.course) ? ex.course.join(', ') : ex.course) : existing.course,
        examName: ex.examName !== undefined ? ex.examName : existing.examName,
        subject: ex.subject !== undefined ? ex.subject : existing.subject,
        testPart: ex.testPart !== undefined ? ex.testPart : existing.testPart,
        testName: ex.testName !== undefined ? ex.testName : existing.testName,
        eachMark: ex.eachMark !== undefined ? Number(ex.eachMark) : existing.eachMark,
        duration: ex.duration !== undefined ? Number(ex.duration) : existing.duration,
        negativeMark: ex.negativeMark !== undefined ? Number(ex.negativeMark) : existing.negativeMark,
        noOfQuestions: ex.noOfQuestions !== undefined ? Number(ex.noOfQuestions) : existing.noOfQuestions,
        status: ex.status !== undefined ? ex.status : existing.status,
        allowStudents: ex.allowStudents !== undefined ? Boolean(ex.allowStudents) : existing.allowStudents,
        examMode: ex.examMode !== undefined ? ex.examMode : existing.examMode,
        pdfUrl: ex.pdfUrl !== undefined ? ex.pdfUrl : existing.pdfUrl,
        scheduledAt,
        excludedStudentIds
      },
      include: {
        questions: true,
        results: true
      }
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// Toggle active/inactive status
export const toggleExamStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.exam.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    const newStatus = existing.status === 'Active' ? 'Inactive' : 'Active';
    const updated = await prisma.exam.update({
      where: { id },
      data: { status: newStatus },
      include: {
        questions: true,
        results: true
      }
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// Toggle allowStudents flag
export const toggleExamAllow = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.exam.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    const updated = await prisma.exam.update({
      where: { id },
      data: { allowStudents: !existing.allowStudents },
      include: {
        questions: true,
        results: true
      }
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// Delete exam and dependencies
export const deleteExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.exam.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    await prisma.exam.delete({ where: { id } });
    res.json({ message: 'Exam and all its questions and results deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Add a single question to an exam
export const addExamQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const q = req.body;

    const exam = await prisma.exam.findUnique({ where: { id } });
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    const newQuestion = await prisma.question.create({
      data: {
        examId: id,
        question: q.question,
        questionUrl: q.questionUrl || null,
        options: q.options || [],
        optionsUrls: q.optionsUrls || [],
        answer: q.answer
      }
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
};

// Log a candidate test result score
export const addExamResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resData = req.body;

    const exam = await prisma.exam.findUnique({
      where: { id },
      select: { id: true, scheduledAt: true, excludedStudentIds: true }
    });
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    if (req.user?.role === 'Student' && (exam.excludedStudentIds || []).includes(req.user.id)) {
      return res.status(403).json({
        error: 'You are not eligible to write this exam.'
      });
    }

    if (req.user?.role === 'Student' && isExamLockedForStudent(exam)) {
      return res.status(403).json({
        error: 'Exam has not opened yet. It opens 10 minutes before the scheduled start time.'
      });
    }

    const student = await prisma.student.findUnique({ where: { id: resData.studentId } });
    const studentName = student ? student.name : (resData.studentName || 'Candidate');

    const result = await prisma.examResult.create({
      data: {
        studentId: resData.studentId,
        studentName: studentName,
        examId: id,
        examName: resData.examName,
        marksObtained: Number(resData.marksObtained),
        totalMarks: Number(resData.totalMarks),
        percentage: Number(resData.percentage),
        date: resData.date || new Date().toISOString().split('T')[0],
        studentAnswers: resData.studentAnswers || null
      }
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// Update a specific question
export const updateExamQuestion = async (req, res, next) => {
  try {
    const { id, qId } = req.params;
    const q = req.body;

    const existingQuestion = await prisma.question.findUnique({
      where: { id: parseInt(qId) }
    });

    if (!existingQuestion) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const updatedQuestion = await prisma.question.update({
      where: { id: parseInt(qId) },
      data: {
        question: q.question !== undefined ? q.question : existingQuestion.question,
        questionUrl: q.questionUrl !== undefined ? q.questionUrl : existingQuestion.questionUrl,
        options: q.options !== undefined ? q.options : existingQuestion.options,
        optionsUrls: q.optionsUrls !== undefined ? q.optionsUrls : existingQuestion.optionsUrls,
        answer: q.answer !== undefined ? q.answer : existingQuestion.answer
      }
    });

    res.json(updatedQuestion);
  } catch (error) {
    next(error);
  }
};
