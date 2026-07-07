import express from 'express';
import {
  getAllStudents,
  createStudent,
  updateStudent,
  toggleStudentStatus,
  payTuition,
  payHostel,
  deleteStudent,
  getPaymentHistory
} from '../controllers/studentController.js';

const router = express.Router();

router.get('/', getAllStudents);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.patch('/:id/status', toggleStudentStatus);
router.post('/:id/pay-tuition', payTuition);
router.post('/:id/pay-hostel', payHostel);
router.get('/:id/payment-history', getPaymentHistory);
router.delete('/:id', deleteStudent);

export default router;
