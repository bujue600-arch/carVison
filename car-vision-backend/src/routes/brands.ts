import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/brands
router.get('/', async (_req: Request, res: Response) => {
  try {
    const brands = await prisma.brand.findMany({
      include: { _count: { select: { cars: true } } },
      orderBy: { name: 'asc' },
    });
    return success(res, brands);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/brands
router.post('/', auth, admin, async (req: Request, res: Response) => {
  try {
    const brand = await prisma.brand.create({ data: req.body });
    return success(res, brand, '创建成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// PUT /api/brands/:id
router.put('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const brand = await prisma.brand.update({
      where: { id },
      data: req.body,
    });
    return success(res, brand, '更新成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/brands/:id — 检查关联车型
router.delete('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    // 检查是否有关联车型
    const carCount = await prisma.car.count({ where: { brandId: id } });
    if (carCount > 0) {
      return fail(res, `该品牌下还有 ${carCount} 个车型，请先删除关联车型`, 400);
    }

    await prisma.brand.delete({ where: { id } });
    return success(res, null, '删除成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
