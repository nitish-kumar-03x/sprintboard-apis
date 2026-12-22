const dashboardService = require("../services/dashboardService");
const { getCache, setCache } = require("../../shared/config/redis");
const sendResponse = require("../../shared/utils/responseHandler");
const errorHandler = require("../../shared/utils/errorHandler");

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const cacheKey = `dashboard:${userId}`;

    // 1. Check Redis cache first
    try {
      const cachedData = await getCache(cacheKey);
      if (cachedData) {
        return sendResponse(
          res,
          200,
          true,
          "Dashboard data retrieved successfully",
          cachedData,
        );
      }
    } catch (redisError) {
      console.error("Redis get error:", redisError.message);
    }

    // 2. Fetch fresh data from service if not in cache
    const data = await dashboardService.getDashboardStats(userId);

    // 3. Cache data in Redis for 1 minute (60 seconds)
    try {
      await setCache(cacheKey, data, 60);
    } catch (redisError) {
      console.error("Redis set error:", redisError.message);
    }

    return sendResponse(
      res,
      200,
      true,
      "Dashboard data retrieved successfully",
      data,
    );
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = { getDashboard };
