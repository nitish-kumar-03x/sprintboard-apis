const express = require("express");
const { getHealth } = require("../controllers/healthController");

const healthRouter = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check API, MySQL, and Redis health
 *     tags: [Health]
 *     security: []
 *     responses:
 *       200:
 *         description: All services are healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   example: ok
 *                 uptime:
 *                   type: number
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 services:
 *                   type: object
 *                   properties:
 *                     mysql:
 *                       type: string
 *                       example: up
 *                     redis:
 *                       type: string
 *                       example: up
 *       503:
 *         description: One or more services are degraded or down
 */
healthRouter.get("/", getHealth);

module.exports = healthRouter;
