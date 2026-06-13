import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/utils/asyncHandler.js';
import { authRepository } from './auth.repository.js';

const SALT_ROUNDS = 10;

export const toUserDTO = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role.name,
  roleId: user.roleId,
  createdAt: user.createdAt,
});

export const authService = {
  async register({ name, email, password, role = 'SALES' }) {
    const existing = await authRepository.findUserByEmail(email);
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const roleRecord = await authRepository.findRoleByName(role);
    if (!roleRecord) {
      throw new AppError(`Role ${role} not found`, 400);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await authRepository.createUser({
      name,
      email,
      password: hashedPassword,
      roleId: roleRecord.id,
    });

    const token = jwt.sign(
      { userId: user.id, role: user.role.name },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return {
      user: toUserDTO(user),
      token,
    };
  },

  async login({ email, password }) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role.name },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return {
      user: toUserDTO(user),
      token,
    };
  },

  async getProfile(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return toUserDTO(user);
  },
};
