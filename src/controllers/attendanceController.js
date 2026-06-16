import prisma from '../config/db.js';

export const getAttendanceRoster = async (req, res, next) => {
  try {
    const records = await prisma.attendance.findMany();
    
    // Transform flat database rows to nested object
    const roster = {};
    for (const record of records) {
      const { date, session, studentId, status } = record;
      
      if (!roster[date]) {
        roster[date] = { Morning: {}, Afternoon: {}, Evening: {} };
      }
      if (!roster[date][session]) {
        roster[date][session] = {};
      }
      
      roster[date][session][studentId] = status;
    }
    
    res.json(roster);
  } catch (error) {
    next(error);
  }
};

export const saveAttendanceRoster = async (req, res, next) => {
  try {
    const { date, session, records } = req.body;

    if (!date || !session || !records) {
      return res.status(400).json({ error: 'Missing date, session or records parameter' });
    }

    const results = [];
    
    for (const [studentId, status] of Object.entries(records)) {
      // Confirm student exists to prevent foreign key errors
      const studentExists = await prisma.student.findUnique({
        where: { id: studentId }
      });
      
      if (!studentExists) {
        continue;
      }

      const upserted = await prisma.attendance.upsert({
        where: {
          date_session_studentId: {
            date,
            session,
            studentId
          }
        },
        update: {
          status: Boolean(status)
        },
        create: {
          date,
          session,
          studentId,
          status: Boolean(status)
        }
      });
      results.push(upserted);
    }

    res.json({ message: 'Attendance records updated successfully', count: results.length });
  } catch (error) {
    next(error);
  }
};
