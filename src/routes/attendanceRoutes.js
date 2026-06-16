import express from 'express';
import {
  getAttendanceRoster,
  saveAttendanceRoster
} from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/', getAttendanceRoster);
router.post('/', saveAttendanceRoster);

export default router;
