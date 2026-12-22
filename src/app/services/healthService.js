const pool = require("../../shared/config/database");
const { redisClient, isRedisReady } = require("../../shared/config/redis");

const checkHealth = async () => {
  const health = {
    success: true,
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      mysql: "down",
      redis: "down",
    },
  };

  try {
    await pool.query("SELECT 1");
    health.services.mysql = "up";
  } catch (error) {
    health.success = false;
    health.status = "degraded";
  }

  try {
    if (isRedisReady()) {
      await redisClient.ping();
      health.services.redis = "up";
    } else {
      health.success = false;
      health.status = "degraded";
    }
  } catch (error) {
    health.success = false;
    health.status = "degraded";
  }

  const isHealthy =
    health.services.mysql === "up" && health.services.redis === "up";

  return { isHealthy, health };
};

module.exports = {
  checkHealth,
};
