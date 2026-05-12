import { Router, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/users
router.get('/', auth, admin, async (req: Request, res: Response) => {
  try {
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize as string) || 10, 1), 100);
    const skip = (page - 1) * pageSize;
    const { keyword, role } = req.query;

    const where: Prisma.UserWhereInput = {};

    if (role && typeof role === 'string') {
      where.role = role as any;
    }

    if (keyword && typeof keyword === 'string' && keyword.trim()) {
      const kw = keyword.trim();
      where.OR = [
        { username: { contains: kw } },
        { email: { contains: kw } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              testDrives: true,
              favorites: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    return success(res, { list: users, total, page, pageSize });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/users/:id
router.get('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        avatar: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            testDrives: true,
            favorites: true,
          },
        },
      },
    });

    if (!user) return fail(res, '用户不存在', 404);

    // 获取最近5条收藏
    const favorites = await prisma.favorite.findMany({
      where: { userId: id },
      include: { car: { include: { brand: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // 获取最近5条试驾预约
    const testDrives = await prisma.testDrive.findMany({
      where: { userId: id },
      include: { car: { include: { brand: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return success(res, { ...user, favorites, testDrives });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
