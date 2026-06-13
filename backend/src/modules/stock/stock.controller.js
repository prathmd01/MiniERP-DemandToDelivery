import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse } from '../../shared/utils/response.js';
import { stockService } from '../inventory/inventory.service.js';

export const getStockLedger = asyncHandler(async (req, res) => {
  const filters = {
    productId: req.query.productId ? Number(req.query.productId) : undefined,
    movementType: req.query.movementType,
  };
  const ledger = await stockService.getLedger(filters);
  return successResponse(res, ledger, 'Stock ledger retrieved');
});

export const getStockLedgerByProduct = asyncHandler(async (req, res) => {
  const ledger = await stockService.getLedgerByProduct(Number(req.params.productId));
  return successResponse(res, ledger, 'Product stock ledger retrieved');
});
