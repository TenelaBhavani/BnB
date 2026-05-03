import { Router, Response, Request } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { AuthRequest, verifyAuth } from '../middleware/auth.js';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

const router = Router();

// Validate email format
const validateEmail = body('email').isEmail().normalizeEmail();
const validatePassword = body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters');

// Register endpoint
router.post(
  '/register',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    validateEmail,
    validatePassword,
    body('confirmPassword').custom((value: any, { req }: any) => value === (req as any).body.password).withMessage('Passwords do not match'),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { username, email, password } = req.body;

      // Check if user exists
      const existingUser = await User.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        res.status(400).json({ message: 'User already exists with that email or username' });
        return;
      }

      // Create new user
      const user = new User({ username, email, password });
      await user.save();

      // Generate JWT token
      const secretOrPublic = (process.env.JWT_SECRET || 'secret') as string | Buffer;
      const token = (jwt.sign as any)(
        { userId: user._id },
        secretOrPublic,
        {
          expiresIn: process.env.JWT_EXPIRE || '7d',
        }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(500).json({ message: error.message || 'Registration failed' });
    }
  }
);

// Login endpoint
router.post(
  '/login',
  [validateEmail, validatePassword],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        res.status(400).json({ message: 'Invalid credentials' });
        return;
      }

      // Compare password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        res.status(400).json({ message: 'Invalid credentials' });
        return;
      }

      // Generate JWT token
      const secretOrPublic = (process.env.JWT_SECRET || 'secret') as string | Buffer;
      const token = (jwt.sign as any)(
        { userId: user._id },
        secretOrPublic,
        {
          expiresIn: process.env.JWT_EXPIRE || '7d',
        }
      );

      res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ message: error.message || 'Login failed' });
    }
  }
);

// Forgot password endpoint
router.post('/forgot-password', [validateEmail], async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: 'No user found with that email' });
      return;
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpiry = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    // Send email (commented out for now - requires SMTP setup)
    // const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    // await sendEmail(email, 'Password Reset', `Click here to reset: ${resetUrl}`);

    res.status(200).json({
      success: true,
      message: 'Password reset email would be sent (email service not configured)',
      // In production, uncomment this to send actual email
      resetToken: resetToken, // Remove in production
    });
  } catch (error: any) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: error.message || 'Forgot password request failed' });
  }
});

// Reset password endpoint
router.post(
  '/reset-password',
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    validatePassword,
    body('confirmPassword').custom((value: any, { req }: any) => value === (req as any).body.password).withMessage('Passwords do not match'),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    try {
      const { token, password } = req.body;

      // Hash the token to match what's in database
      const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

      // Find user with valid reset token
      const user = await User.findOne({
        resetPasswordToken: resetTokenHash,
        resetPasswordExpiry: { $gt: new Date() },
      });

      if (!user) {
        res.status(400).json({ message: 'Invalid or expired reset token' });
        return;
      }

      // Update password
      user.password = password;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpiry = undefined;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Password reset successful',
      });
    } catch (error: any) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: error.message || 'Password reset failed' });
    }
  }
);

// Get current user endpoint
router.get('/me', verifyAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({
      success: true,
      user: { id: user._id, username: user.username, email: user.email },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch user' });
  }
});

export default router;
