import prisma from '../../config/database.js';

export const productRepository = {
  create: (data) => prisma.product.create({ data }),

  findAll: () =>
    prisma.product.findMany({
      include: { inventory: true },
      orderBy: { createdAt: 'desc' },
    }),

  findById: (id) =>
    prisma.product.findUnique({
      where: { id },
      include: { inventory: true },
    }),

  update: (id, data) =>
    prisma.product.update({
      where: { id },
      data,
      include: { inventory: true },
    }),

  delete: (id) => prisma.product.delete({ where: { id } }),
};
