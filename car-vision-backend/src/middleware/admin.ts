import { Request, Response, NextFunction } from 'express';
import { fail } from '../utils/response';

export function admin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return fail(res, '需要管理员权限', 403);
  }
  next();
}
