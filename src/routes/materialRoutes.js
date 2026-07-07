import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  getAllMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  getAllSales,
  recordMaterialSale
} from '../controllers/materialController.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

router.get('/', getAllMaterials);
router.post('/', upload.array('images', 3), createMaterial);
router.put('/:id', upload.array('images', 3), updateMaterial);
router.delete('/:id', deleteMaterial);
router.get('/sales', getAllSales);
router.post('/sales', recordMaterialSale);

export default router;
