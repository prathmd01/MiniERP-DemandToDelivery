import { Router } from 'express';
import { register, login, getProfile } from './auth.controller.js';
import { authenticate } from '../../shared/middleware/auth.middleware.js';
import { validate, registerSchema, loginSchema } from '../../shared/middleware/validate.middleware.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, getProfile);

export default router;
