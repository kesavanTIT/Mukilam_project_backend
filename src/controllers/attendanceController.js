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
      
      roster[date][session][studentId] = {
        status,
        isEligible: record.isEligible !== false
      };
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
    
    for (const [studentId, data] of Object.entries(records)) {
      // Determine if data is a boolean (legacy) or an object
      const isLegacy = typeof data === 'boolean';
      const status = isLegacy ? data : data.status;
      const isEligible = isLegacy ? true : (data.isEligible !== false);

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
          status: Boolean(status),
          isEligible: Boolean(isEligible)
        },
        create: {
          date,
          session,
          studentId,
          status: Boolean(status),
          isEligible: Boolean(isEligible)
        }
      });
      results.push(upserted);
    }

    res.json({ message: 'Attendance records updated successfully', count: results.length });
  } catch (error) {
    next(error);
  }
};
