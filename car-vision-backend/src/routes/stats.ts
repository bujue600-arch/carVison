import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/stats/overview — 总览数据
router.get('/overview', auth, admin, async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalUsers,
      totalCars,
      totalTestDrives,
      monthTestDrives,
      monthNewUsers,
      totalFavorites,
      lastMonthTestDrives,
      lastMonthNewUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.car.count({ where: { status: 'ACTIVE' } }),
      prisma.testDrive.count(),
      prisma.testDrive.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.user.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.favorite.count(),
      prisma.testDrive.count({ where: { createdAt: { gte: lastMonthStart, lt: monthStart } } }),
      prisma.user.count({ where: { createdAt: { gte: lastMonthStart, lt: monthStart } } }),
    ]);

    const monthViews = await prisma.browseHistory.count({
      where: { createdAt: { gte: monthStart } },
    });
    const lastMonthViews = await prisma.browseHistory.count({
      where: { createdAt: { gte: lastMonthStart, lt: monthStart } },
    });

    const calcTrend = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    success(res, {
      totalUsers,
      totalCars,
      totalTestDrives,
      monthTestDrives,
      monthNewUsers,
      totalFavorites,
      monthViews,
      trends: {
        users: calcTrend(monthNewUsers, lastMonthNewUsers),
        testDrives: calcTrend(monthTestDrives, lastMonthTestDrives),
        views: calcTrend(monthViews, lastMonthViews),
      },
    });
  } catch (err: any) {
    fail(res, err.message, 500);
  }
});

// GET /api/stats/trend — 近N天趋势
router.get('/trend', auth, admin, async (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 7;
    const safeDays = Math.min(Math.max(days, 1), 90);

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - safeDays + 1);

    const [testDrives, newUsers, views] = await Promise.all([
      prisma.testDrive.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true },
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true },
      }),
      prisma.browseHistory.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true },
      }),
    ]);

    const dateMap: Record<string, { testDrives: number; newUsers: number; views: number }> = {};

    for (let i = 0; i < safeDays; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dateMap[key] = { testDrives: 0, newUsers: 0, views: 0 };
    }

    const toDateKey = (d: Date) =>
      `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    testDrives.forEach((t) => {
      const key = toDateKey(t.createdAt);
      if (dateMap[key]) dateMap[key].testDrives++;
    });
    newUsers.forEach((u) => {
      const key = toDateKey(u.createdAt);
      if (dateMap[key]) dateMap[key].newUsers++;
    });
    views.forEach((v) => {
      const key = toDateKey(v.createdAt);
      if (dateMap[key]) dateMap[key].views++;
    });

    const dates = Object.keys(dateMap);
    success(res, {
      dates,
      testDrives: dates.map((d) => dateMap[d].testDrives),
      newUsers: dates.map((d) => dateMap[d].newUsers),
      views: dates.map((d) => dateMap[d].views),
    });
  } catch (err: any) {
    fail(res, err.message, 500);
  }
});

// GET /api/stats/hot-cars — 热门车型 TOP10
router.get('/hot-cars', auth, admin, async (_req: Request, res: Response) => {
  try {
    const cars = await prisma.car.findMany({
      where: { status: 'ACTIVE' },
      include: {
        brand: { select: { name: true } },
        _count: {
          select: {
            browseHistory: true,
            favorites: true,
            testDrives: true,
          },
        },
      },
      orderBy: { browseHistory: { _count: 'desc' } },
      take: 10,
    });

    success(res, {
      cars: cars.map((car) => ({
        id: car.id,
        name: car.name,
        brand: car.brand.name,
        coverImage: car.coverImage,
        viewCount: car._count.browseHistory,
        favoriteCount: car._count.favorites,
        testDriveCount: car._count.testDrives,
      })),
    });
  } catch (err: any) {
    fail(res, err.message, 500);
  }
});

// GET /api/stats/category-distribution — 车型分类分布
router.get('/category-distribution', auth, admin, async (_req: Request, res: Response) => {
  try {
    const categoryMap: Record<string, string> = {
      SEDAN: '轿车',
      SUV: 'SUV',
      MPV: 'MPV',
      SPORTS: '跑车',
      NEW_ENERGY: '新能源',
    };

    const groups = await prisma.car.groupBy({
      by: ['category'],
      where: { status: 'ACTIVE' },
      _count: { category: true },
    });

    success(res, {
      categories: groups.map((g) => ({
        name: categoryMap[g.category] || g.category,
        count: g._count.category,
      })),
    });
  } catch (err: any) {
    fail(res, err.message, 500);
  }
});

// GET /api/stats/public — 首页公开统计数据（无需登录）
router.get('/public', async (_req: Request, res: Response) => {
  try {
    const [totalCars, totalBrands, totalUsers] = await Promise.all([
      prisma.car.count({ where: { status: 'ACTIVE' } }),
      prisma.brand.count(),
      prisma.user.count(),
    ]);
    success(res, { totalCars, totalBrands, totalUsers });
  } catch (err: any) {
    fail(res, err.message, 500);
  }
});

export default router;
