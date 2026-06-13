import { Router } from 'express';
import {
  createInventory,
  getInventories,
  getInventoryById,
  updateInventory,
  reserveStock,
  releaseStock,
  increaseStock,
  decreaseStock,
} from './inventory.controller.js';
import { authenticate } from '../../shared/middleware/auth.middleware.js';
import { authorize } from '../../shared/middleware/role.middleware.js';
import {
  validate,
  createInventorySchema,
  updateInventorySchema,
  inventoryIdSchema,
  stockQuantitySchema,
} from '../../shared/middleware/validate.middleware.js';

const router = Router();

const inventoryRoles = ['ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER', 'SALES'];

router.use(authenticate);

router.post('/', authorize(...inventoryRoles), validate(createInventorySchema), createInventory);
router.get('/', authorize(...inventoryRoles), getInventories);
router.get('/:id', authorize(...inventoryRoles), validate(inventoryIdSchema), getInventoryById);
router.put('/:id', authorize('ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER'), validate(updateInventorySchema), updateInventory);
router.post('/:id/reserve', authorize(...inventoryRoles), validate(stockQuantitySchema), reserveStock);
router.post('/:id/release', authorize(...inventoryRoles), validate(stockQuantitySchema), releaseStock);
router.post('/:id/increase', authorize('ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER', 'PURCHASE'), validate(stockQuantitySchema), increaseStock);
router.post('/:id/decrease', authorize('ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER', 'SALES'), validate(stockQuantitySchema), decreaseStock);

export default router;
