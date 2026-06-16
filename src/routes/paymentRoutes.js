import express from 'express';
import {
  getFeesPayments,
  getHostelPayments
} from '../controllers/paymentController.js';

const router = express.Router();

router.get('/fees', getFeesPayments);
router.get('/hostel', getHostelPayments);

export default router;
