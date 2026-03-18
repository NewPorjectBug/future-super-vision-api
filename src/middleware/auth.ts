import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      message: 'Unauthorized',
      data: null
    });
  }

  const token = authHeader.substring(7);

  try {
    const payload = verifyToken(token);
    (req as any).userId = payload.userId;
    (req as any).openid = payload.openid;
    next();
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: 'Invalid token',
      data: null
    });
  }
}