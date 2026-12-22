const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const app = require("./app");
const pool = require("../shared/config/database");
const { redisClient } = require("../shared/config/redis");
const { emailQueue } = require("../shared/queues/emailQueue");
const { logger } = require("../shared/utils/logger");

const HOST = process.env.HOST || "localhost";
const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    const connection = await pool.getConnection();
    logger.info("Database connected successfully");
    connection.release();

    try {
      if (redisClient.status === "wait") {
        await redisClient.connect();
        logger.info("Redis connected successfully");
      }
    } catch (redisError) {
      logger.warn({ err: redisError.message }, "Redis connection failed");
    }

    const server = app.listen(PORT, () => {
      logger.info(`Server is listening on http://${HOST}:${PORT}`);
      logger.info(`Swagger UI is available at http://${HOST}:${PORT}/docs`);
    });

    let isShuttingDown = false;
    const shutdown = (signal) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      logger.info(`Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await Promise.allSettled([
          pool.end(),
          redisClient.quit(),
          emailQueue.close(),
        ]);
        logger.info("Server closed cleanly");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error({ err: error }, "Failed to start server");
    process.exit(1);
  }
};

startServer();
