const { prisma } = require('../config/database');
const { success, paginated, error } = require('../utils/response');

const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true, _count: { select: { tasks: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count(),
    ]);

    return paginated(res, { users }, {
      total, page, limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    }, 'Users retrieved successfully');
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true, email: true, name: true, role: true, isActive: true, createdAt: true, updatedAt: true,
        tasks: { select: { id: true, title: true, status: true, priority: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 10 },
        _count: { select: { tasks: true } },
      },
    });

    if (!user) return error(res, 'User not found', 404);
    return success(res, { user }, 'User retrieved successfully');
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return error(res, 'Admins cannot change their own role', 400);
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { role: req.body.role },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });

    return success(res, { user }, 'User role updated successfully');
  } catch (err) {
    next(err);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return error(res, 'Admins cannot deactivate their own account', 400);
    }

    const currentUser = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!currentUser) return error(res, 'User not found', 404);

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: !currentUser.isActive },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });

    return success(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (err) {
    next(err);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, usersByRole, tasksByStatus] = await Promise.all([
      prisma.user.count(),
      prisma.task.count(),
      prisma.user.groupBy({ by: ['role'], _count: { role: true } }),
      prisma.task.groupBy({ by: ['status'], _count: { status: true } }),
    ]);

    return success(res, {
      stats: {
        totalUsers,
        totalTasks,
        usersByRole: Object.fromEntries(usersByRole.map((r) => [r.role, r._count.role])),
        tasksByStatus: Object.fromEntries(tasksByStatus.map((s) => [s.status, s._count.status])),
      },
    }, 'Dashboard statistics retrieved successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, toggleUserStatus, getDashboardStats };
