import { Router } from 'express';
import { forgotPassword, login, register, resetPassword } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import {
	forgotPasswordSchema,
	loginSchema,
	registerSchema,
	resetPasswordSchema
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), register);
router.post('/login', validate({ body: loginSchema }), login);
router.post('/forgot-password', validate({ body: forgotPasswordSchema }), forgotPassword);
router.post('/reset-password', validate({ body: resetPasswordSchema }), resetPassword);

export default router;
