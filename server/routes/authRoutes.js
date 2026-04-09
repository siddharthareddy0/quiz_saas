import express from 'express';
import { body } from 'express-validator';
import passport from 'passport';

import {
  forgotPassword,
  googleCallback,
  login,
  me,
  register,
  resetPassword,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post(
  '/register',
  [body('email').isEmail(), body('password').isLength({ min: 6 })],
  register
);

router.post('/login', [body('email').isEmail(), body('password').isString()], login);

router.post('/forgot-password', [body('email').isEmail()], forgotPassword);

router.post(
  '/reset-password',
  [body('email').isEmail(), body('token').isString(), body('password').isLength({ min: 6 })],
  resetPassword
);

router.get('/google', passport.authenticate('google', { scope: ['email', 'profile'], session: false }));

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/api/auth/google/failure' }),
  googleCallback
);

router.get('/google/failure', (req, res) => {
  res.status(401).json({ message: 'Failed to authenticate' });
});

router.get('/me', requireAuth, me);

export default router;
