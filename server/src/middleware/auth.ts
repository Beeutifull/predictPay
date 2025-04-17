import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface JwtPayload {
  userId: number;
  companyId: number;
}

// Extend Express Request interface to include user and company information
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        companyId: number;
      };
    }
  }
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Autentifikacija je neophodna');
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      throw new Error('Token nije prosleđen');
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, companyId: true }
    });
    
    if (!user) {
      throw new Error('Korisnik nije pronađen');
    }
    
    // Attach user to request
    req.user = user;
    
    next();
  } catch (error) {
    const err = error as Error;
    res.status(401).json({ error: { message: err.message || 'Niste autorizovani' } });
  }
};
