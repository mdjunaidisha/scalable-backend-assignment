const { prisma } = require('../config/database');

const createTask = async (userId, data) => {
  return prisma.task.create({
    data: { ...data, userId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
};

const getTasks = async (userId, role, { page = 1, limit = 10, status, priority, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (role !== 'ADMIN') {
    where.userId = userId;
  }
  if (status) where.status = status;
  if (priority) where.priority = priority;

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: { user: { select: { id: true, name: true, email: true } } },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

const getTaskById = async (taskId, userId, role) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  if (role !== 'ADMIN' && task.userId !== userId) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  return task;
};

const updateTask = async (taskId, userId, role, data) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });

  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  if (role !== 'ADMIN' && task.userId !== userId) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  return prisma.task.update({
    where: { id: taskId },
    data,
    include: { user: { select: { id: true, name: true, email: true } } },
  });
};

const deleteTask = async (taskId, userId, role) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });

  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }

  if (role !== 'ADMIN' && task.userId !== userId) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  await prisma.task.delete({ where: { id: taskId } });
};

const getTaskStats = async (userId, role) => {
  const where = role !== 'ADMIN' ? { userId } : {};

  const [total, byStatus, byPriority] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.groupBy({ by: ['status'], where, _count: { status: true } }),
    prisma.task.groupBy({ by: ['priority'], where, _count: { priority: true } }),
  ]);

  return {
    total,
    byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count.status])),
    byPriority: Object.fromEntries(byPriority.map((p) => [p.priority, p._count.priority])),
  };
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, getTaskStats };
