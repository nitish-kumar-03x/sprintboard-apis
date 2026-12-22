const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validateMiddleware");
const {
  createTaskSchema,
  updateTaskSchema,
  getTasksSchema,
  addCommentSchema,
  idParamSchema,
} = require("../validators/task.validator");
const tasksRouter = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  addComment,
} = require("../controllers/taskController");

/**
 * @swagger
 * /api/private/tasks:
 *   post:
 *     summary: Create a new task (Manager only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - assignedTo
 *               - projectId
 *               - startDate
 *               - dueDate
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [TODO, IN_PROGRESS, COMPLETED, BLOCKED, CANCELLED]
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH, URGENT]
 *               progress:
 *                 type: integer
 *               assignedTo:
 *                 type: integer
 *               projectId:
 *                 type: integer
 *               startDate:
 *                 type: string
 *                 format: date-time
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Task created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Manager only)
 */
tasksRouter.post(
  "/",
  authMiddleware,
  roleMiddleware(["manager"]),
  validate(createTaskSchema),
  createTask,
);

/**
 * @swagger
 * /api/private/tasks:
 *   get:
 *     summary: Get all tasks (paginated and filterable)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [TODO, IN_PROGRESS, COMPLETED, BLOCKED, CANCELLED]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, URGENT]
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: integer
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: integer
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: progressMin
 *         schema:
 *           type: integer
 *       - in: query
 *         name: progressMax
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of tasks
 *       401:
 *         description: Unauthorized
 */
tasksRouter.get(
  "/",
  authMiddleware,
  validate(getTasksSchema, "query"),
  getTasks,
);

// Maintained for backward compatibility
tasksRouter.post("/all", authMiddleware, validate(getTasksSchema), getTasks);

/**
 * @swagger
 * /api/private/tasks/{id}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task data
 *       404:
 *         description: Task not found
 */
tasksRouter.get(
  "/:id",
  authMiddleware,
  validate(idParamSchema, "params"),
  getTaskById,
);

/**
 * @swagger
 * /api/private/tasks/update/{id}:
 *   put:
 *     summary: Update task (Manager only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [TODO, IN_PROGRESS, COMPLETED, BLOCKED, CANCELLED]
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH, URGENT]
 *               progress:
 *                 type: integer
 *               assignedTo:
 *                 type: integer
 *                 nullable: true
 *               projectId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Task updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Task not found
 */
tasksRouter.put(
  "/update/:id",
  authMiddleware,
  roleMiddleware(["manager"]),
  validate(idParamSchema, "params"),
  validate(updateTaskSchema),
  updateTask,
);

/**
 * @swagger
 * /api/private/tasks/{id}:
 *   delete:
 *     summary: Delete task (Manager only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Task deleted
 */
tasksRouter.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(["manager"]),
  validate(idParamSchema, "params"),
  deleteTask,
);

/**
 * @swagger
 * /api/private/tasks/comments:
 *   post:
 *     summary: Add comment to a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - message
 *             properties:
 *               id:
 *                 type: integer
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comment added
 *       400:
 *         description: Validation error
 *       404:
 *         description: Task not found
 */
tasksRouter.post(
  "/comments",
  authMiddleware,
  validate(addCommentSchema),
  addComment,
);

module.exports = tasksRouter;
