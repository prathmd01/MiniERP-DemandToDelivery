import { Router } from 'express';
import { getStockLedger, getStockLedgerByProduct } from './stock.controller.js';
import { authenticate } from '../../shared/middleware/auth.middleware.js';
import { authorize } from '../../shared/middleware/role.middleware.js';
import { validate, stockLedgerQuerySchema } from '../../shared/middleware/validate.middleware.js';

const router = Router();

const ledgerRoles = ['ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER', 'SALES', 'PURCHASE'];

router.use(authenticate);

router.get('/', authorize(...ledgerRoles), validate(stockLedgerQuerySchema), getStockLedger);
router.get('/product/:productId', authorize(...ledgerRoles), getStockLedgerByProduct);

export default router;
