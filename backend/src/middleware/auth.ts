import { Request, Response, NextFunction } from 'express';
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
  user?: any;
  body: any;
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

export const verifyAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      res.status(401).json({ message: 'No token provided' });
      return;
    }

    const decoded = jwt.verify(
      token,
      (process.env.JWT_SECRET || 'secret') as string | Buffer
    );
    req.userId = (decoded as any).userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
