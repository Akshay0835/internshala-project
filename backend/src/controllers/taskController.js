const taskService = require('../services/taskService');
const { taskSchema } = require('../models/validation');

const createTask = async (req, res, next) => {
  try {
    const { error, value } = taskSchema.validate(req.body);
    if (error) {
      error.isJoi = true;
      return next(error);
    }

    const task = await taskService.createTask(req.user.id, value);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getTasks(req.user);
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { error, value } = taskSchema.validate(req.body);
    if (error) {
      error.isJoi = true;
      return next(error);
    }

    const task = await taskService.updateTask(req.params.id, req.user.id, req.user.role, value);
    res.status(200).json(task);
  } catch (error) {
    res.status(403).json({ error: error.message });
  }
};

const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user.id, req.user.role);
    res.status(204).send();
  } catch (error) {
    res.status(403).json({ error: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
