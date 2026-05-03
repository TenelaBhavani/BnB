import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export interface AdminRequest extends Request {
  userId?: string;
  user?: any;
}

export const adminAuth = async (req: AdminRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(401).json({ message: 'No token provided' });
      return;
    }

    const secretOrPublic = (process.env.JWT_SECRET || 'secret') as string | Buffer;
    const decoded: any = jwt.verify(token, secretOrPublic);
    req.userId = decoded.userId;

    // Fetch user and check role
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (user.role !== 'admin') {
      res.status(403).json({ message: 'Access denied. Admin privileges required.' });
      return;
    }

    req.user = user;
    next();
  } catch (error: any) {
    console.error('Admin auth error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
};
