import { Router, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { auth } from '../middleware/auth';
import { admin } from '../middleware/admin';
import { success, fail } from '../utils/response';
import { prisma } from '../lib/prisma';

const router = Router();

// 状态流转规则
const STATUS_TRANSITIONS: Record<string, { target: string; adminOnly: boolean }[]> = {
  PENDING: [
    { target: 'CONFIRMED', adminOnly: true },
    { target: 'CANCELLED', adminOnly: false },
  ],
  CONFIRMED: [
    { target: 'COMPLETED', adminOnly: true },
    { target: 'CANCELLED', adminOnly: false },
  ],
};

// GET /api/test-drives/stats
router.get('/stats', auth, admin, async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [pending, totalThisMonth] = await Promise.all([
      prisma.testDrive.count({ where: { status: 'PENDING' } }),
      prisma.testDrive.count({ where: { createdAt: { gte: monthStart } } }),
    ]);
    return success(res, { pending, totalThisMonth });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// GET /api/test-drives
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const isAdmin = req.user!.role === 'ADMIN';
    const page = Math.max(parseInt(req.query.page as string) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(req.query.pageSize as string) || 10, 1), 100);
    const skip = (page - 1) * pageSize;

    // 构建查询条件
    const where: Prisma.TestDriveWhereInput = {};

    // 非管理员只能看自己的
    if (!isAdmin) {
      where.userId = req.user!.id;
    }

    // 按状态筛选
    if (req.query.status) {
      where.status = req.query.status as any;
    }

    // 按车型筛选
    if (req.query.carId) {
      where.carId = parseInt(req.query.carId as string);
    }

    // 关键词搜索（用户名或车型名）
    if (req.query.keyword && typeof req.query.keyword === 'string') {
      const kw = req.query.keyword.trim();
      if (kw) {
        where.OR = [
          { user: { username: { contains: kw } } },
          { car: { name: { contains: kw } } },
        ];
      }
    }

    const [list, total] = await Promise.all([
      prisma.testDrive.findMany({
        where,
        include: {
          car: { include: { brand: true } },
          user: { select: { id: true, username: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.testDrive.count({ where }),
    ]);

    return success(res, { list, total, page, pageSize });
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// POST /api/test-drives
router.post('/', auth, async (req: Request, res: Response) => {
  try {
    const { carId, dealer, appointmentDate, appointmentTime, contactName, contactPhone, remark } = req.body;

    // 校验 carId
    if (!carId) return fail(res, '请选择车型');
    const car = await prisma.car.findUnique({ where: { id: parseInt(carId) } });
    if (!car) return fail(res, '车型不存在');
    if (car.status !== 'ACTIVE') return fail(res, '该车型暂不可预约');

    // 校验经销商
    if (!dealer || !dealer.trim()) return fail(res, '请选择经销商');

    // 校验预约日期
    if (!appointmentDate) return fail(res, '请选择预约日期');
    const date = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(date.getTime())) return fail(res, '日期格式不正确');
    if (date < today) return fail(res, '预约日期不能早于今天');

    // 校验预约时间
    if (!appointmentTime) return fail(res, '请选择预约时间');
    if (!/^\d{2}:\d{2}$/.test(appointmentTime)) return fail(res, '时间格式不正确');

    // 校验联系人姓名
    if (!contactName || !contactName.trim()) return fail(res, '请输入联系人姓名');
    if (contactName.trim().length < 2 || contactName.trim().length > 20) {
      return fail(res, '联系人姓名需要2-20个字符');
    }

    // 校验联系电话
    if (!contactPhone) return fail(res, '请输入联系电话');
    if (!/^1[3-9]\d{9}$/.test(contactPhone)) return fail(res, '请输入正确的11位手机号');

    const drive = await prisma.testDrive.create({
      data: {
        userId: req.user!.id,
        carId: parseInt(carId),
        dealer: dealer.trim(),
        appointmentDate: date,
        appointmentTime,
        contactName: contactName.trim(),
        contactPhone,
        remark: remark?.trim() || null,
      },
      include: {
        car: { include: { brand: true } },
      },
    });

    return success(res, drive, '预约成功');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// PATCH /api/test-drives/:id/status
router.patch('/:id/status', auth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!status) return fail(res, '请提供目标状态');

    const drive = await prisma.testDrive.findUnique({ where: { id } });
    if (!drive) return fail(res, '预约记录不存在', 404);

    const isAdmin = req.user!.role === 'ADMIN';
    const isOwner = drive.userId === req.user!.id;

    // 权限检查
    if (!isAdmin && !isOwner) {
      return fail(res, '无权操作', 403);
    }

    // 普通用户只能取消
    if (!isAdmin && status !== 'CANCELLED') {
      return fail(res, '普通用户只能取消预约');
    }

    // 状态流转校验
    const allowedTransitions = STATUS_TRANSITIONS[drive.status];
    if (!allowedTransitions) {
      return fail(res, `当前状态 ${drive.status} 不可变更`);
    }

    const transition = allowedTransitions.find((t) => t.target === status);
    if (!transition) {
      return fail(res, `不允许从 ${drive.status} 变更为 ${status}`);
    }

    // 管理员专属操作校验
    if (transition.adminOnly && !isAdmin) {
      return fail(res, '该操作需要管理员权限');
    }

    const updated = await prisma.testDrive.update({
      where: { id },
      data: { status },
      include: {
        car: { include: { brand: true } },
        user: { select: { id: true, username: true, avatar: true } },
      },
    });

    const statusLabels: Record<string, string> = {
      CONFIRMED: '已确认',
      COMPLETED: '已完成',
      CANCELLED: '已取消',
    };

    return success(res, updated, `预约${statusLabels[status] || '已更新'}`);
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// PATCH /api/test-drives/:id/cancel（保留兼容）
router.patch('/:id/cancel', auth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const drive = await prisma.testDrive.findUnique({ where: { id } });
    if (!drive) return fail(res, '预约记录不存在', 404);

    if (req.user!.role !== 'ADMIN' && drive.userId !== req.user!.id) {
      return fail(res, '无权操作', 403);
    }
    if (drive.status !== 'PENDING' && drive.status !== 'CONFIRMED') {
      return fail(res, '当前状态不可取消');
    }

    const updated = await prisma.testDrive.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    return success(res, updated, '已取消预约');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

// DELETE /api/test-drives/:id（仅管理员）
router.delete('/:id', auth, admin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const drive = await prisma.testDrive.findUnique({ where: { id } });
    if (!drive) return fail(res, '预约记录不存在', 404);

    await prisma.testDrive.delete({ where: { id } });
    return success(res, null, '已删除');
  } catch (err: any) {
    return fail(res, err.message);
  }
});

export default router;
