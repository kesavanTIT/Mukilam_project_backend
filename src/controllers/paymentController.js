import prisma from '../config/db.js';

export const getFeesPayments = async (req, res, next) => {
  try {
    const feesPayments = await prisma.feesPayment.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(feesPayments);
  } catch (error) {
    next(error);
  }
};

export const getHostelPayments = async (req, res, next) => {
  try {
    const hostelPayments = await prisma.hostelPayment.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(hostelPayments);
  } catch (error) {
    next(error);
  }
};
