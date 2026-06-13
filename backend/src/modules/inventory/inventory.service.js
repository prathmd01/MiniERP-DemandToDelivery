import prisma from '../../config/database.js';
import { AppError } from '../../shared/utils/asyncHandler.js';
import { inventoryRepository } from '../inventory/inventory.repository.js';
import { stockLedgerRepository } from '../stock/stock.repository.js';

const computeFreeToUse = (onHandQty, reservedQty) => {
  return Number(onHandQty) - Number(reservedQty);
};

export const toInventoryDTO = (inventory) => ({
  id: inventory.id,
  productId: inventory.productId,
  productName: inventory.product?.name,
  onHandQty: Number(inventory.onHandQty),
  reservedQty: Number(inventory.reservedQty),
  freeToUseQty: Number(inventory.freeToUseQty),
  createdAt: inventory.createdAt,
  updatedAt: inventory.updatedAt,
});

export const toLedgerDTO = (entry) => ({
  id: entry.id,
  productId: entry.productId,
  productName: entry.product?.name,
  movementType: entry.movementType,
  quantity: Number(entry.quantity),
  referenceType: entry.referenceType,
  referenceId: entry.referenceId,
  createdAt: entry.createdAt,
});

const createLedgerEntry = async (tx, {
  productId,
  movementType,
  quantity,
  referenceType,
  referenceId,
}) => {
  return stockLedgerRepository.create(
    {
      productId,
      movementType,
      quantity,
      referenceType,
      referenceId: referenceId || null,
    },
    tx
  );
};

export const inventoryService = {
  async create({ productId, onHandQty = 0 }) {
    const existing = await inventoryRepository.findByProductId(productId);
    if (existing) {
      throw new AppError('Inventory already exists for this product', 409);
    }

    const freeToUseQty = computeFreeToUse(onHandQty, 0);

    const inventory = await prisma.$transaction(async (tx) => {
      const created = await tx.inventory.create({
        data: {
          productId,
          onHandQty,
          reservedQty: 0,
          freeToUseQty,
        },
        include: { product: true },
      });

      if (Number(onHandQty) > 0) {
        await createLedgerEntry(tx, {
          productId,
          movementType: 'PURCHASE_IN',
          quantity: onHandQty,
          referenceType: 'MANUAL_ADJUSTMENT',
          referenceId: `INV-CREATE-${created.id}`,
        });
      }

      return created;
    });

    return toInventoryDTO(inventory);
  },

  async findAll() {
    const items = await inventoryRepository.findAll();
    return items.map(toInventoryDTO);
  },

  async findById(id) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }
    return toInventoryDTO(inventory);
  },

  async update(id, { onHandQty }) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }

    const oldOnHand = Number(inventory.onHandQty);
    const newOnHand = Number(onHandQty);
    const diff = newOnHand - oldOnHand;

    if (diff === 0) {
      return toInventoryDTO(inventory);
    }

    const freeToUseQty = computeFreeToUse(newOnHand, inventory.reservedQty);

    if (freeToUseQty < 0) {
      throw new AppError('Reserved quantity exceeds on-hand quantity', 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await inventoryRepository.updateWithTransaction(tx, id, {
        onHandQty: newOnHand,
        freeToUseQty,
      });

      await createLedgerEntry(tx, {
        productId: inventory.productId,
        movementType: diff > 0 ? 'PURCHASE_IN' : 'SALE_OUT',
        quantity: Math.abs(diff),
        referenceType: 'MANUAL_ADJUSTMENT',
        referenceId: `INV-UPDATE-${id}`,
      });

      return result;
    });

    return toInventoryDTO(updated);
  },

  async reserveStock(id, quantity, referenceId) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }

    const qty = Number(quantity);
    const freeToUse = computeFreeToUse(inventory.onHandQty, inventory.reservedQty);

    if (qty > freeToUse) {
      throw new AppError(
        `Insufficient free stock. Available: ${freeToUse}, Requested: ${qty}`,
        400
      );
    }

    const newReserved = Number(inventory.reservedQty) + qty;
    const newFreeToUse = computeFreeToUse(inventory.onHandQty, newReserved);

    const updated = await prisma.$transaction(async (tx) => {
      const result = await inventoryRepository.updateWithTransaction(tx, id, {
        reservedQty: newReserved,
        freeToUseQty: newFreeToUse,
      });

      await createLedgerEntry(tx, {
        productId: inventory.productId,
        movementType: 'RESERVE',
        quantity: qty,
        referenceType: 'STOCK_RESERVATION',
        referenceId: referenceId || `RESERVE-${id}-${Date.now()}`,
      });

      return result;
    });

    return toInventoryDTO(updated);
  },

  async releaseStock(id, quantity, referenceId) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }

    const qty = Number(quantity);
    const reserved = Number(inventory.reservedQty);

    if (qty > reserved) {
      throw new AppError(
        `Cannot release more than reserved. Reserved: ${reserved}, Requested: ${qty}`,
        400
      );
    }

    const newReserved = reserved - qty;
    const newFreeToUse = computeFreeToUse(inventory.onHandQty, newReserved);

    const updated = await prisma.$transaction(async (tx) => {
      const result = await inventoryRepository.updateWithTransaction(tx, id, {
        reservedQty: newReserved,
        freeToUseQty: newFreeToUse,
      });

      await createLedgerEntry(tx, {
        productId: inventory.productId,
        movementType: 'UNRESERVE',
        quantity: qty,
        referenceType: 'STOCK_RESERVATION',
        referenceId: referenceId || `RELEASE-${id}-${Date.now()}`,
      });

      return result;
    });

    return toInventoryDTO(updated);
  },

  async increaseStock(id, quantity, referenceId) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }

    const qty = Number(quantity);
    const newOnHand = Number(inventory.onHandQty) + qty;
    const newFreeToUse = computeFreeToUse(newOnHand, inventory.reservedQty);

    const updated = await prisma.$transaction(async (tx) => {
      const result = await inventoryRepository.updateWithTransaction(tx, id, {
        onHandQty: newOnHand,
        freeToUseQty: newFreeToUse,
      });

      await createLedgerEntry(tx, {
        productId: inventory.productId,
        movementType: 'PURCHASE_IN',
        quantity: qty,
        referenceType: 'MANUAL_ADJUSTMENT',
        referenceId: referenceId || `INCREASE-${id}-${Date.now()}`,
      });

      return result;
    });

    return toInventoryDTO(updated);
  },

  async decreaseStock(id, quantity, referenceId) {
    const inventory = await inventoryRepository.findById(id);
    if (!inventory) {
      throw new AppError('Inventory not found', 404);
    }

    const qty = Number(quantity);
    const freeToUse = computeFreeToUse(inventory.onHandQty, inventory.reservedQty);

    if (qty > freeToUse) {
      throw new AppError(
        `Insufficient free stock to decrease. Available: ${freeToUse}, Requested: ${qty}`,
        400
      );
    }

    const newOnHand = Number(inventory.onHandQty) - qty;
    const newFreeToUse = computeFreeToUse(newOnHand, inventory.reservedQty);

    const updated = await prisma.$transaction(async (tx) => {
      const result = await inventoryRepository.updateWithTransaction(tx, id, {
        onHandQty: newOnHand,
        freeToUseQty: newFreeToUse,
      });

      await createLedgerEntry(tx, {
        productId: inventory.productId,
        movementType: 'SALE_OUT',
        quantity: qty,
        referenceType: 'MANUAL_ADJUSTMENT',
        referenceId: referenceId || `DECREASE-${id}-${Date.now()}`,
      });

      return result;
    });

    return toInventoryDTO(updated);
  },
};

export const stockService = {
  async getLedger(filters) {
    const entries = await stockLedgerRepository.findAll(filters);
    return entries.map(toLedgerDTO);
  },

  async getLedgerByProduct(productId) {
    const entries = await stockLedgerRepository.findByProductId(productId);
    return entries.map(toLedgerDTO);
  },
};
