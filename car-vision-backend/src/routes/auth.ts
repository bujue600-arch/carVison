import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { auth } from '../middleware/auth';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// 登录接口频率限制：同一 IP 每 15 分钟最多 10 次尝试
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { code: 429, message: '登录尝试过于频繁，请 15 分钟后再试' },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { username, password, email, phone } = req.body;

    // 校验必填字段
    if (!username || !password) {
      return fail(res, '用户名和密码不能为空');
    }

    // 校验用户名长度
    if (username.length < 3 || username.length > 20) {
      return fail(res, '用户名长度应为 3-20 个字符');
    }

    // 校验密码长度
    if (password.length < 6 || password.length > 20) {
      return fail(res, '密码长度应为 6-20 个字符');
    }

    // 校验邮箱格式（如果提供了）
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return fail(res, '邮箱格式不正确');
      }
    }

    // 校验用户名是否已存在
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return fail(res, '用户名已存在');
    }

    // 密码加密
    const hashed = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await prisma.user.create({
      data: { username, password: hashed, email: email || null, phone: phone || null },
    });

    return success(res, {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    }, '注册成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return fail(res, '用户名和密码不能为空');
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return fail(res, '用户名或密码错误');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return fail(res, '用户名或密码错误');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return success(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/auth/me
router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, username: true, email: true, phone: true, avatar: true, role: true, createdAt: true },
    });
    if (!user) return fail(res, '用户不存在', 404);
    return success(res, user);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// PUT /api/auth/profile
router.put('/profile', auth, async (req: Request, res: Response) => {
  try {
    const { email, phone, avatar } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(avatar !== undefined && { avatar }),
      },
      select: { id: true, username: true, email: true, phone: true, avatar: true, role: true, createdAt: true },
    });

    return success(res, user, '更新成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
