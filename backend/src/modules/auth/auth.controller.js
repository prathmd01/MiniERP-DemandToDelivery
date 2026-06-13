import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse } from '../../shared/utils/response.js';
import { authService } from './auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  return successResponse(res, result, 'User registered successfully', 201);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return successResponse(res, result, 'Login successful');
});

export const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  return successResponse(res, user, 'Profile retrieved');
});
