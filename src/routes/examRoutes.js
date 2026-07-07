import express from 'express';
import {
  getAllExams,
  createExam,
  updateExam,
  toggleExamStatus,
  toggleExamAllow,
  deleteExam,
  addExamQuestion,
  addExamResult,
  updateExamQuestion
} from '../controllers/examController.js';

const router = express.Router();

router.get('/', getAllExams);
router.post('/', createExam);
router.put('/:id', updateExam);
router.patch('/:id/status', toggleExamStatus);
router.patch('/:id/allow', toggleExamAllow);
router.delete('/:id', deleteExam);
router.post('/:id/questions', addExamQuestion);
router.put('/:id/questions/:qId', updateExamQuestion);
router.post('/:id/results', addExamResult);

export default router;
