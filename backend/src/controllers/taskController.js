const taskService = require('../services/taskService');
const { success, paginated } = require('../utils/response');

const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.user.id, req.body);
    return success(res, { task }, 'Task created successfully', 201);
  } catch (err) {
    next(err);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { tasks, pagination } = await taskService.getTasks(req.user.id, req.user.role, req.query);
    return paginated(res, { tasks }, pagination, 'Tasks retrieved successfully');
  } catch (err) {
    next(err);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user.id, req.user.role);
    return success(res, { task }, 'Task retrieved successfully');
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.user.id, req.user.role, req.body);
    return success(res, { task }, 'Task updated successfully');
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user.id, req.user.role);
    return success(res, null, 'Task deleted successfully');
  } catch (err) {
    next(err);
  }
};

const getTaskStats = async (req, res, next) => {
  try {
    const stats = await taskService.getTaskStats(req.user.id, req.user.role);
    return success(res, { stats }, 'Task statistics retrieved successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask, getTaskStats };
