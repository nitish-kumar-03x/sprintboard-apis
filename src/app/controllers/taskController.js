const taskService = require("../services/taskService");
const sendResponse = require("../../shared/utils/responseHandler");
const errorHandler = require("../../shared/utils/errorHandler");

const createTask = async (req, res) => {
  try {
    const task = await taskService.createTask(req.body, req.user.id);
    return sendResponse(res, 201, true, "Task created successfully", task);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const getTasks = async (req, res) => {
  try {
    const filters = { ...req.query, ...req.body };
    const data = await taskService.getTasks(filters);
    return sendResponse(res, 200, true, "Tasks retrieved successfully", data);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    return sendResponse(res, 200, true, "Task retrieved successfully", task);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body);
    return sendResponse(res, 200, true, "Task updated successfully", task);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const deleteTask = async (req, res) => {
  try {
    await taskService.deleteTask(req.params.id);
    return sendResponse(res, 200, true, "Task deleted successfully");
  } catch (error) {
    return errorHandler(error, res);
  }
};

const addComment = async (req, res) => {
  try {
    const task = await taskService.addComment(
      req.body.id,
      req.body.message,
      req.user.id,
    );
    return sendResponse(res, 201, true, "Comment added successfully", task);
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  addComment,
};
