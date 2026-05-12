import { Response } from 'express';

export function success(res: Response, data: any = null, message = 'success') {
  return res.json({ code: 200, message, data });
}

export function fail(res: Response, message = '操作失败', code = 400) {
  return res.json({ code, message });
}
