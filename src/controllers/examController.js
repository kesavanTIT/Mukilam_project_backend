import prisma from '../config/db.js';

// Get all exams with nested questions and results
export const getAllExams = async (req, res, next) => {
  try {
    const exams = await prisma.exam.findMany({
      include: {
        questions: true,
        results: true
      },
      orderBy: { id: 'asc' }
    });
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

// Create a new exam blueprint
export const createExam = async (req, res, next) => {
  try {
    const ex = req.body;
    const count = await prisma.exam.count();
    const padding = String(count + 1).padStart(3, '0');
    const newId = ex.id || `EXAM-${padding}`;

    const newExam = await prisma.exam.create({
      data: {
        id: newId,
        course: ex.course,
        examName: ex.examName,
        subject: ex.subject,
        testPart: ex.testPart,
        testName: ex.testName,
        eachMark: Number(ex.eachMark || 1),
        duration: Number(ex.duration || 0),
        negativeMark: Number(ex.negativeMark || 0),
        noOfQuestions: Number(ex.noOfQuestions || 0),
        status: ex.status || 'Active',
        allowStudents: ex.allowStudents || false
      },
      include: {
        questions: true,
        results: true
      }
    });
    res.status(201).json(newExam);
  } catch (error) {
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

    const updated = await prisma.exam.update({
      where: { id },
      data: {
        course: ex.course !== undefined ? ex.course : existing.course,
        examName: ex.examName !== undefined ? ex.examName : existing.examName,
        subject: ex.subject !== undefined ? ex.subject : existing.subject,
        testPart: ex.testPart !== undefined ? ex.testPart : existing.testPart,
        testName: ex.testName !== undefined ? ex.testName : existing.testName,
        eachMark: ex.eachMark !== undefined ? Number(ex.eachMark) : existing.eachMark,
        duration: ex.duration !== undefined ? Number(ex.duration) : existing.duration,
        negativeMark: ex.negativeMark !== undefined ? Number(ex.negativeMark) : existing.negativeMark,
        noOfQuestions: ex.noOfQuestions !== undefined ? Number(ex.noOfQuestions) : existing.noOfQuestions,
        status: ex.status !== undefined ? ex.status : existing.status,
        allowStudents: ex.allowStudents !== undefined ? Boolean(ex.allowStudents) : existing.allowStudents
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
        options: q.options || [],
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
        date: resData.date || new Date().toISOString().split('T')[0]
      }
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};
