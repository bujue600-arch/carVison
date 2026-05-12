import { Request, Response, NextFunction } from 'express';
import { fail } from '../utils/response';

const isProd = process.env.NODE_ENV === 'production';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('[Error]', err.message);
  const message = isProd ? '服务器内部错误，请稍后重试' : (err.message || '服务器内部错误');
  return fail(res, message, 500);
}
