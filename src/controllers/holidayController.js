import prisma from '../config/db.js';

export const getHolidays = async (req, res, next) => {
  try {
    const holidays = await prisma.holiday.findMany({
      orderBy: { date: 'asc' }
    });
    res.json(holidays);
  } catch (error) {
    next(error);
  }
};

export const addHoliday = async (req, res, next) => {
  try {
    const { date, name } = req.body;
    if (!date || !name) {
      return res.status(400).json({ error: 'Date and name are required' });
    }

    const existing = await prisma.holiday.findUnique({ where: { date } });
    if (existing) {
      return res.status(400).json({ error: 'A holiday already exists for this date' });
    }

    const newHoliday = await prisma.holiday.create({
      data: { date, name }
    });
    res.status(201).json(newHoliday);
  } catch (error) {
    next(error);
  }
};

export const deleteHoliday = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await prisma.holiday.findUnique({ where: { id: Number(id) } });
    if (!holiday) {
      return res.status(404).json({ error: 'Holiday not found' });
    }

    await prisma.holiday.delete({ where: { id: Number(id) } });
    res.json({ success: true, message: 'Holiday deleted successfully' });
  } catch (error) {
    next(error);
  }
};
