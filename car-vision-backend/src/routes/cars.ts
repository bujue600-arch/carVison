import { Router, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/cars/compare — 车型对比数据，放在 /:id 之前避免路由冲突
router.get('/compare', async (req: Request, res: Response) => {
  try {
    const idsParam = req.query.ids as string;
    if (!idsParam) return fail(res, '请提供对比车型ID', 400);

    const ids = idsParam
      .split(',')
      .map((s) => parseInt(s.trim()))
      .filter((n) => !isNaN(n));

    if (ids.length < 2) return fail(res, '至少需要2个车型ID');
    if (ids.length > 4) return fail(res, '最多支持4个车型对比');

    const cars = await prisma.car.findMany({
      where: { id: { in: ids }, status: 'ACTIVE' },
      include: { brand: true, colors: true },
    });

    // 按传入顺序排列
    const sorted = ids
      .map((id) => cars.find((c) => c.id === id))
      .filter(Boolean);

    return success(res, sorted);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/cars/featured — 放在 /:id 之前避免路由冲突
router.get('/featured', async (_req: Request, res: Response) => {
  try {
    const cars = await prisma.car.findMany({
      where: { isFeatured: true, status: 'ACTIVE' },
      include: { brand: true, colors: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
    });
    return success(res, cars);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/cars — 分页 + 筛选 + 排序
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize as string) || 12, 1), 100);
    const skip = (page - 1) * pageSize;

    // 构建筛选条件
    const where: Prisma.CarWhereInput = { status: 'ACTIVE' };

    if (req.query.brandId) {
      where.brandId = parseInt(req.query.brandId as string);
    }
    if (req.query.category) {
      where.category = req.query.category as string;
    }
    if (req.query.keyword) {
      const keyword = (req.query.keyword as string).trim().slice(0, 100);
      if (keyword) where.name = { contains: keyword };
    }
    if (req.query.priceMin || req.query.priceMax) {
      where.priceMin = {};
      if (req.query.priceMin) where.priceMin.gte = parseFloat(req.query.priceMin as string);
      if (req.query.priceMax) where.priceMin.lte = parseFloat(req.query.priceMax as string);
    }

    // 排序
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as string) === 'asc' ? 'asc' : 'desc';
    const allowedSortFields = ['price', 'year', 'createdAt'];
    const orderByField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    // price 排序用 priceMin 字段
    const orderField = orderByField === 'price' ? 'priceMin' : orderByField;
    const orderBy: Prisma.CarOrderByWithRelationInput = { [orderField]: sortOrder } as Prisma.CarOrderByWithRelationInput;

    const [list, total] = await Promise.all([
      prisma.car.findMany({
        where,
        include: { brand: true, colors: true },
        orderBy,
        skip,
        take: pageSize,
      }),
      prisma.car.count({ where }),
    ]);

    return success(res, { list, total, page, pageSize });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/cars/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { brand: true, colors: true },
    });
    if (!car) return fail(res, '车型不存在', 404);
    return success(res, car);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/cars/:id/related — 同品牌相关车型
router.get('/:id/related', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const car = await prisma.car.findUnique({ where: { id }, select: { brandId: true } });
    if (!car) return fail(res, '车型不存在', 404);

    const related = await prisma.car.findMany({
      where: { brandId: car.brandId, status: 'ACTIVE', id: { not: id } },
      include: { brand: true, colors: true },
      take: 6,
      orderBy: { createdAt: 'desc' },
    });
    return success(res, related);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/cars — 支持嵌套创建 colors
router.post('/', auth, admin, async (req: Request, res: Response) => {
  try {
    const { colors, ...carData } = req.body;

    // 类型转换：确保数值字段为数字
    const data: Record<string, unknown> = { ...carData };
    const numberFields = [
      'brandId', 'year', 'priceMin', 'priceMax', 'horsepower', 'torque',
      'topSpeed', 'rangeKm', 'wheelbase', 'length', 'width', 'height',
    ];
    for (const field of numberFields) {
      if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
        data[field] = Number(data[field]);
      }
    }
    const floatFields = ['acceleration', 'batteryCapacity'];
    for (const field of floatFields) {
      if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
        data[field] = parseFloat(data[field] as string);
      }
    }

    // 嵌套创建颜色
    if (colors && Array.isArray(colors) && colors.length > 0) {
      data.colors = { create: colors };
    }

    const car = await prisma.car.create({
      data: data as Prisma.CarCreateInput,
      include: { brand: true, colors: true },
    });
    return success(res, car, '创建成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// PUT /api/cars/:id — 颜色先删后增
router.put('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { colors, ...carData } = req.body;

    // 类型转换
    const data: Record<string, unknown> = { ...carData };
    const numberFields = [
      'brandId', 'year', 'priceMin', 'priceMax', 'horsepower', 'torque',
      'topSpeed', 'rangeKm', 'wheelbase', 'length', 'width', 'height',
    ];
    for (const field of numberFields) {
      if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
        data[field] = Number(data[field]);
      }
    }
    const floatFields = ['acceleration', 'batteryCapacity'];
    for (const field of floatFields) {
      if (data[field] !== undefined && data[field] !== null && data[field] !== '') {
        data[field] = parseFloat(data[field] as string);
      }
    }

    // 使用事务：先删旧颜色，再创建新颜色，同时更新车型
    const car = await prisma.$transaction(async (tx) => {
      if (colors && Array.isArray(colors)) {
        await tx.carColor.deleteMany({ where: { carId: id } });
        if (colors.length > 0) {
          data.colors = { create: colors };
        }
      }
      return tx.car.update({
        where: { id },
        data: data as Prisma.CarUpdateInput,
        include: { brand: true, colors: true },
      });
    });

    return success(res, car, '更新成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/cars/:id — 软删除
router.delete('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const car = await prisma.car.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
    return success(res, car, '删除成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
