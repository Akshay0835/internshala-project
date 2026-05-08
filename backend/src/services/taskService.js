const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Scalability Note: If the app scales, we can introduce Redis caching here.
// e.g., Before querying DB, check if `tasks:${userId}` exists in Redis cache.

const createTask = async (userId, data) => {
  return await prisma.task.create({
    data: {
      ...data,
      userId
    }
  });
};

const getTasks = async (user) => {
  if (user.role === 'Admin') {
    // Admins can see all tasks
    return await prisma.task.findMany({ include: { user: { select: { email: true } } } });
  } else {
    // Users can only see their own tasks
    return await prisma.task.findMany({
      where: { userId: user.id }
    });
  }
};

const updateTask = async (taskId, userId, role, data) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error('Task not found');

  if (role !== 'Admin' && task.userId !== userId) {
    throw new Error('Unauthorized');
  }

  return await prisma.task.update({
    where: { id: taskId },
    data
  });
};

const deleteTask = async (taskId, userId, role) => {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error('Task not found');

  if (role !== 'Admin' && task.userId !== userId) {
    throw new Error('Unauthorized');
  }

  return await prisma.task.delete({
    where: { id: taskId }
  });
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
