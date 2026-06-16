import express from 'express';
import {
  getAllStudents,
  createStudent,
  updateStudent,
  toggleStudentStatus,
  payTuition,
  payHostel
} from '../controllers/studentController.js';

const router = express.Router();

router.get('/', getAllStudents);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.patch('/:id/status', toggleStudentStatus);
router.post('/:id/pay-tuition', payTuition);
router.post('/:id/pay-hostel', payHostel);

export default router;
