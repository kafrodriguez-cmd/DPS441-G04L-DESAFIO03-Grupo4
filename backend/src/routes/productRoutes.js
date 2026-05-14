import express from 'express';
import { 
  getProductos, 
  getProductoById, 
  updateStock, 
  updateProducto, 
  createProducto 
} from '../controllers/productController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/productos', authenticateToken, getProductos);
router.get('/productos/:id', authenticateToken, getProductoById);
router.put('/productos/:id', authenticateToken, updateProducto);    
router.post('/productos', authenticateToken, createProducto);        

export default router;