const Joi = require("joi");

const taskStatuses = [
  "TODO",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
  "CANCELLED",
];
const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(2).max(255).required(),
  description: Joi.string().trim().min(1).required(),
  status: Joi.string()
    .valid(...taskStatuses)
    .optional(),
  priority: Joi.string()
    .valid(...taskPriorities)
    .optional(),
  progress: Joi.number().integer().min(0).max(100).optional(),
  assignedTo: Joi.number().integer().positive().required(),
  projectId: Joi.number().integer().positive().required(),
  startDate: Joi.date().required(),
  dueDate: Joi.date().min(Joi.ref("startDate")).required().messages({
    "date.min": "Due date must be on or after start date",
  }),
  tags: Joi.array().items(Joi.string().trim()).optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(2).max(255).optional(),
  description: Joi.string().trim().min(1).optional(),
  status: Joi.string()
    .valid(...taskStatuses)
    .optional(),
  priority: Joi.string()
    .valid(...taskPriorities)
    .optional(),
  progress: Joi.number().integer().min(0).max(100).optional(),
  assignedTo: Joi.number().integer().positive().allow(null).optional(),
  projectId: Joi.number().integer().positive().optional(),
  startDate: Joi.date().optional(),
  dueDate: Joi.date().optional(),
  tags: Joi.array().items(Joi.string().trim()).optional(),
}).min(1);

const getTasksSchema = Joi.object({
  status: Joi.string()
    .valid(...taskStatuses)
    .optional(),
  priority: Joi.string()
    .valid(...taskPriorities)
    .optional(),
  dueDate: Joi.date().optional(),
  assignedTo: Joi.number().integer().positive().optional(),
  createdBy: Joi.number().integer().positive().optional(),
  projectId: Joi.number().integer().positive().optional(),
  progressMin: Joi.number().integer().min(0).max(100).optional(),
  progressMax: Joi.number().integer().min(0).max(100).optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

const addCommentSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
  message: Joi.string().trim().min(1).max(2000).required(),
});

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  getTasksSchema,
  addCommentSchema,
  idParamSchema,
};
