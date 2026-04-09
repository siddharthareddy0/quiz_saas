import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';

import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { resetPasswordEmailHtml } from '../utils/authEmailTemplates.js';
import { sendMail } from '../utils/mailer.js';
import { generateRawToken, hashToken } from '../utils/tokenUtils.js';

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function getClientOrigin() {
  return process.env.CLIENT_ORIGIN || 'http://localhost:5173';
}

function buildFrontendUrl(pathname, params) {
  const url = new URL(pathname, getClientOrigin());
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    url.searchParams.set(k, String(v));
  });
  return url.toString();
}

async function sendPasswordResetEmail(user, rawToken) {
  const resetUrl = buildFrontendUrl('/reset-password', { token: rawToken, email: user.email });
  await sendMail({
    to: user.email,
    subject: 'Reset your password',
    html: resetPasswordEmailHtml({ name: user.name, resetUrl }),
  });
}

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new HttpError('Invalid input', 400);
    }

    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new HttpError('Email already in use', 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name || '', email, passwordHash });

    const token = signToken(user._id.toString());

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new HttpError('Invalid input', 400);
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      throw new HttpError('Invalid credentials', 401);
    }

    if (!user.passwordHash) {
      throw new HttpError('Invalid credentials', 401);
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new HttpError('Invalid credentials', 401);
    }

    const token = signToken(user._id.toString());

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (e) {
    next(e);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new HttpError('Invalid input', 400);
    }

    const { email } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() });

    if (user) {
      const rawToken = generateRawToken();
      user.passwordResetTokenHash = hashToken(rawToken);
      user.passwordResetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      await sendPasswordResetEmail(user, rawToken);
    }

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (e) {
    next(e);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new HttpError('Invalid input', 400);
    }

    const { email, token, password } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      throw new HttpError('Invalid reset link', 400);
    }

    const tokenHash = hashToken(String(token));
    if (!user.passwordResetTokenHash || user.passwordResetTokenHash !== tokenHash) {
      throw new HttpError('Invalid reset link', 400);
    }
    if (!user.passwordResetTokenExpiresAt || user.passwordResetTokenExpiresAt.getTime() < Date.now()) {
      throw new HttpError('Reset link expired', 400);
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.passwordResetTokenHash = undefined;
    user.passwordResetTokenExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (e) {
    next(e);
  }
}

export async function googleCallback(req, res, next) {
  try {
    const profile = req.user;
    const email = profile?.emails?.[0]?.value;
    if (!email) {
      throw new HttpError('Google account has no email', 400);
    }

    const name = profile?.displayName || profile?.name?.givenName || '';

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, emailVerified: true });
    } else if (!user.emailVerified) {
      user.emailVerified = true;
      user.emailVerificationTokenHash = undefined;
      user.emailVerificationTokenExpiresAt = undefined;
      await user.save();
    }

    const token = signToken(user._id.toString());

    const redirectUrl = new URL('/auth', getClientOrigin());
    redirectUrl.searchParams.set('token', token);
    redirectUrl.searchParams.set('id', user._id.toString());
    redirectUrl.searchParams.set('name', user.name || '');
    redirectUrl.searchParams.set('email', user.email);

    res.redirect(redirectUrl.toString());
  } catch (e) {
    next(e);
  }
}

export async function me(req, res) {
  res.json({ user: req.user });
}
