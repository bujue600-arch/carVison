import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/favorites
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize as string) || 20));
    const skip = (page - 1) * pageSize;

    const [favorites, total] = await Promise.all([
      prisma.favorite.findMany({
        where: { userId: req.user!.id },
        include: { car: { include: { brand: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.favorite.count({ where: { userId: req.user!.id } }),
    ]);
    return success(res, { list: favorites, total, page, pageSize });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/favorites
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { carId } = req.body;
    const existing = await prisma.favorite.findUnique({
      where: { userId_carId: { userId: req.user!.id, carId } },
    });
    if (existing) return fail(res, '已收藏该车型');

    const fav = await prisma.favorite.create({
      data: { userId: req.user!.id, carId },
    });
    return success(res, fav, '收藏成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/favorites/check/:carId
router.get('/check/:carId', auth, async (req: Request, res: Response) => {
  try {
    const carId = parseInt(req.params.carId);
    const fav = await prisma.favorite.findUnique({
      where: { userId_carId: { userId: req.user!.id, carId } },
    });
    return success(res, {
      isFavorite: !!fav,
      favoriteId: fav?.id,
    });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/favorites/car/:carId
router.delete('/car/:carId', auth, async (req: Request, res: Response) => {
  try {
    const carId = parseInt(req.params.carId);
    const fav = await prisma.favorite.findUnique({
      where: { userId_carId: { userId: req.user!.id, carId } },
    });
    if (!fav) return fail(res, '收藏记录不存在', 404);
    await prisma.favorite.delete({ where: { id: fav.id } });
    return success(res, null, '取消收藏成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/favorites/:id
router.delete('/:id', auth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const fav = await prisma.favorite.findUnique({ where: { id } });
    if (!fav || fav.userId !== req.user!.id) {
      return fail(res, '收藏记录不存在', 404);
    }
    await prisma.favorite.delete({ where: { id } });
    return success(res, null, '取消收藏成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
