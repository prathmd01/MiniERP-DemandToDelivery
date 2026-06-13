import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import productRoutes from '../modules/product/product.routes.js';
import inventoryRoutes from '../modules/inventory/inventory.routes.js';
import stockRoutes from '../modules/stock/stock.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Odoo ERP API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/stock-ledger', stockRoutes);

export default router;
