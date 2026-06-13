import prisma from '../../config/database.js';

export const authRepository = {
  findUserByEmail: (email) =>
    prisma.user.findUnique({
      where: { email },
      include: { role: true },
    }),

  findUserById: (id) =>
    prisma.user.findUnique({
      where: { id },
      include: { role: true },
    }),

  findRoleByName: (name) =>
    prisma.role.findUnique({
      where: { name },
    }),

  createUser: (data) =>
    prisma.user.create({
      data,
      include: { role: true },
    }),
};
