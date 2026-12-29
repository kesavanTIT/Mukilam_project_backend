import express from 'express';
import {
  getLeavePolicy,
  upsertLeavePolicy,
  getLeaveRequests,
  createLeaveRequest,
  reviewLeaveRequest,
  deleteLeaveRequest
} from '../controllers/leaveController.js';

const router = express.Router();

router.get('/policy', getLeavePolicy);
router.put('/policy', upsertLeavePolicy);
router.get('/', getLeaveRequests);
router.post('/', createLeaveRequest);
router.patch('/:id/review', reviewLeaveRequest);
router.delete('/:id', deleteLeaveRequest);

export default router;

