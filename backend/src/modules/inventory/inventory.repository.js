import prisma from '../../config/database.js';

export const inventoryRepository = {
  create: (data) =>
    prisma.inventory.create({
      data,
      include: { product: true },
    }),

  findAll: () =>
    prisma.inventory.findMany({
      include: { product: true },
      orderBy: { updatedAt: 'desc' },
    }),

  findById: (id) =>
    prisma.inventory.findUnique({
      where: { id },
      include: { product: true },
    }),

  findByProductId: (productId) =>
    prisma.inventory.findUnique({
      where: { productId },
      include: { product: true },
    }),

  update: (id, data) =>
    prisma.inventory.update({
      where: { id },
      data,
      include: { product: true },
    }),

  updateWithTransaction: async (tx, id, data) =>
    tx.inventory.update({
      where: { id },
      data,
      include: { product: true },
    }),
};
