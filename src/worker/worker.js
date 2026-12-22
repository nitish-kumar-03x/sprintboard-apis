const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const pool = require("../shared/config/database");
const { redisClient } = require("../shared/config/redis");
const { logger } = require("../shared/utils/logger");
const { startEmailWorker } = require("./workers/emailWorker");

const startWorkers = async () => {
  try {
    const connection = await pool.getConnection();
    logger.info("Worker connected to MySQL successfully");
    connection.release();

    if (redisClient.status === "wait") {
      await redisClient.connect();
      logger.info("Worker connected to Redis successfully");
    }

    const emailWorker = startEmailWorker();
    logger.info("Email worker is running and listening for jobs");

    const shutdown = async (signal) => {
      logger.info(`Worker received ${signal}. Shutting down gracefully...`);
      await emailWorker.close();
      await redisClient.quit();
      await pool.end();
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error({ err: error }, "Failed to start worker");
    process.exit(1);
  }
};

startWorkers();
