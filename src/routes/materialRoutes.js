import express from 'express';
import {
  getAllMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  getAllSales,
  recordMaterialSale
} from '../controllers/materialController.js';

const router = express.Router();

router.get('/', getAllMaterials);
router.post('/', createMaterial);
router.put('/:id', updateMaterial);
router.delete('/:id', deleteMaterial);
router.get('/sales', getAllSales);
router.post('/sales', recordMaterialSale);

export default router;
