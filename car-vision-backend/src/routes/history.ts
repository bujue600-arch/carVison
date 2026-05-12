import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/history
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const pageSize = 50;
    const skip = (page - 1) * pageSize;

    const [history, total] = await Promise.all([
      prisma.browseHistory.findMany({
        where: { userId: req.user!.id },
        include: { car: { include: { brand: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.browseHistory.count({ where: { userId: req.user!.id } }),
    ]);
    return success(res, { list: history, total, page, pageSize });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/history
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { carId } = req.body;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    // 去重：1小时内已浏览过同一车型则更新时间
    const existing = await prisma.browseHistory.findFirst({
      where: {
        userId: req.user!.id,
        carId,
        createdAt: { gte: oneHourAgo },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existing) {
      const updated = await prisma.browseHistory.update({
        where: { id: existing.id },
        data: { createdAt: new Date() },
      });
      return success(res, updated);
    }

    const record = await prisma.browseHistory.create({
      data: { userId: req.user!.id, carId },
    });
    return success(res, record);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/history (清空所有)
router.delete('/', auth, async (req: Request, res: Response) => {
  try {
    await prisma.browseHistory.deleteMany({
      where: { userId: req.user!.id },
    });
    return success(res, null, '已清空浏览历史');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/history/:id (删除单条)
router.delete('/:id', auth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const record = await prisma.browseHistory.findUnique({ where: { id } });
    if (!record || record.userId !== req.user!.id) {
      return fail(res, '记录不存在', 404);
    }
    await prisma.browseHistory.delete({ where: { id } });
    return success(res, null, '已删除');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
