import { z } from 'zod';

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    next();
  } catch (error) {
    next(error);
  }
};

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum([
      'ADMIN',
      'SALES',
      'PURCHASE',
      'MANUFACTURING',
      'INVENTORY_MANAGER',
      'BUSINESS_OWNER',
    ]).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Product name is required'),
    salesPrice: z.coerce.number().positive('Sales price must be positive'),
    costPrice: z.coerce.number().nonnegative('Cost price must be non-negative'),
    procurementStrategy: z.enum(['MTO', 'MTS']).optional(),
    procurementType: z.enum(['BUY', 'MANUFACTURE']).optional(),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z.object({
    name: z.string().min(1).optional(),
    salesPrice: z.coerce.number().positive().optional(),
    costPrice: z.coerce.number().nonnegative().optional(),
    procurementStrategy: z.enum(['MTO', 'MTS']).optional(),
    procurementType: z.enum(['BUY', 'MANUFACTURE']).optional(),
  }),
});

export const productIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export const createInventorySchema = z.object({
  body: z.object({
    productId: z.coerce.number().int().positive(),
    onHandQty: z.coerce.number().nonnegative().default(0),
  }),
});

export const updateInventorySchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z.object({
    onHandQty: z.coerce.number().nonnegative().optional(),
  }),
});

export const inventoryIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export const stockQuantitySchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z.object({
    quantity: z.coerce.number().positive('Quantity must be positive'),
    referenceId: z.string().optional(),
  }),
});

export const stockLedgerQuerySchema = z.object({
  query: z.object({
    productId: z.coerce.number().int().positive().optional(),
    movementType: z.enum([
      'PURCHASE_IN',
      'SALE_OUT',
      'RESERVE',
      'UNRESERVE',
      'MANUFACTURING_CONSUME',
      'MANUFACTURING_PRODUCE',
    ]).optional(),
  }),
});
