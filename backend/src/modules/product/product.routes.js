import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from './product.controller.js';
import { authenticate } from '../../shared/middleware/auth.middleware.js';
import { authorize } from '../../shared/middleware/role.middleware.js';
import {
  validate,
  createProductSchema,
  updateProductSchema,
  productIdSchema,
} from '../../shared/middleware/validate.middleware.js';

const router = Router();

const productRoles = ['ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER', 'SALES', 'PURCHASE'];

router.use(authenticate);

router.post('/', authorize(...productRoles), validate(createProductSchema), createProduct);
router.get('/', authorize(...productRoles), getProducts);
router.get('/:id', authorize(...productRoles), validate(productIdSchema), getProductById);
router.put('/:id', authorize('ADMIN', 'INVENTORY_MANAGER', 'BUSINESS_OWNER'), validate(updateProductSchema), updateProduct);
router.delete('/:id', authorize('ADMIN', 'BUSINESS_OWNER'), validate(productIdSchema), deleteProduct);

export default router;
