import prisma from '../../config/database.js';

export const stockLedgerRepository = {
  create: (data, tx = prisma) =>
    tx.stockLedger.create({ data }),

  findAll: (filters = {}) => {
    const where = {};
    if (filters.productId) where.productId = filters.productId;
    if (filters.movementType) where.movementType = filters.movementType;

    return prisma.stockLedger.findMany({
      where,
      include: { product: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  },

  findByProductId: (productId) =>
    prisma.stockLedger.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
    }),
};
