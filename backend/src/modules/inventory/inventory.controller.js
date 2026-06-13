import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse } from '../../shared/utils/response.js';
import { inventoryService } from './inventory.service.js';

export const createInventory = asyncHandler(async (req, res) => {
  const inventory = await inventoryService.create(req.body);
  return successResponse(res, inventory, 'Inventory created successfully', 201);
});

export const getInventories = asyncHandler(async (req, res) => {
  const inventories = await inventoryService.findAll();
  return successResponse(res, inventories, 'Inventory list retrieved');
});

export const getInventoryById = asyncHandler(async (req, res) => {
  const inventory = await inventoryService.findById(Number(req.params.id));
  return successResponse(res, inventory, 'Inventory retrieved');
});

export const updateInventory = asyncHandler(async (req, res) => {
  const inventory = await inventoryService.update(Number(req.params.id), req.body);
  return successResponse(res, inventory, 'Inventory updated successfully');
});

export const reserveStock = asyncHandler(async (req, res) => {
  const { quantity, referenceId } = req.body;
  const inventory = await inventoryService.reserveStock(
    Number(req.params.id),
    quantity,
    referenceId
  );
  return successResponse(res, inventory, 'Stock reserved successfully');
});

export const releaseStock = asyncHandler(async (req, res) => {
  const { quantity, referenceId } = req.body;
  const inventory = await inventoryService.releaseStock(
    Number(req.params.id),
    quantity,
    referenceId
  );
  return successResponse(res, inventory, 'Stock released successfully');
});

export const increaseStock = asyncHandler(async (req, res) => {
  const { quantity, referenceId } = req.body;
  const inventory = await inventoryService.increaseStock(
    Number(req.params.id),
    quantity,
    referenceId
  );
  return successResponse(res, inventory, 'Stock increased successfully');
});

export const decreaseStock = asyncHandler(async (req, res) => {
  const { quantity, referenceId } = req.body;
  const inventory = await inventoryService.decreaseStock(
    Number(req.params.id),
    quantity,
    referenceId
  );
  return successResponse(res, inventory, 'Stock decreased successfully');
});
