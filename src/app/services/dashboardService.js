const pool = require("../../shared/config/database");
const { getCache, setCache } = require("../../shared/config/redis");
const { logger } = require("../../shared/utils/logger");
const { mapTaskResult } = require("./taskService");

const getDashboardStats = async (userId) => {
  const cacheKey = `dashboard:${userId}`;

  try {
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return cachedData;
    }
  } catch (redisError) {
    logger.warn(
      { err: redisError.message },
      "Redis dashboard cache read failed",
    );
  }

  const [overviewRows] = await pool.query(`
    SELECT 
      COUNT(*) as totalTasks,
      COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completedTasks,
      COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) as inProgressTasks,
      COUNT(CASE WHEN status = 'BLOCKED' THEN 1 END) as blockedTasks,
      COUNT(CASE WHEN status = 'TODO' THEN 1 END) as todoTasks,
      COUNT(CASE WHEN priority = 'HIGH' THEN 1 END) as highPriorityTasks,
      COUNT(CASE WHEN priority = 'URGENT' THEN 1 END) as urgentPriorityTasks
    FROM Tasks 
    WHERE isDeleted = FALSE
  `);

  const [userStatsRows] = await pool.query(
    `
    SELECT 
      COUNT(*) as userTasks,
      COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as userCompletedTasks,
      COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END) as userInProgressTasks
    FROM Tasks
    WHERE assignedTo = ? AND isDeleted = FALSE
  `,
    [userId],
  );

  const [createdStatsRows] = await pool.query(
    `
    SELECT COUNT(*) as tasksCreatedByUser 
    FROM Tasks 
    WHERE createdBy = ? AND isDeleted = FALSE
  `,
    [userId],
  );

  const [recentTasksRaw] = await pool.query(`
    SELECT t.*, 
      c.id as creatorId, c.name as creatorName, c.email as creatorEmail, 
      a.id as assigneeId, a.name as assigneeName, a.email as assigneeEmail 
    FROM Tasks t 
    LEFT JOIN Users c ON t.createdBy = c.id 
    LEFT JOIN Users a ON t.assignedTo = a.id 
    WHERE t.isDeleted = FALSE
    ORDER BY t.createdAt DESC
    LIMIT 5
  `);

  const recentTasks = recentTasksRaw.map(mapTaskResult);

  const stats = {
    overview: {
      totalTasks: overviewRows[0].totalTasks,
      completedTasks: overviewRows[0].completedTasks,
      inProgressTasks: overviewRows[0].inProgressTasks,
      blockedTasks: overviewRows[0].blockedTasks,
      todoTasks: overviewRows[0].todoTasks,
    },
    userStats: {
      userTasks: userStatsRows[0].userTasks,
      userCompletedTasks: userStatsRows[0].userCompletedTasks,
      userInProgressTasks: userStatsRows[0].userInProgressTasks,
      tasksCreatedByUser: createdStatsRows[0].tasksCreatedByUser,
    },
    priorityStats: {
      highPriorityTasks: overviewRows[0].highPriorityTasks,
      urgentPriorityTasks: overviewRows[0].urgentPriorityTasks,
    },
    recentTasks,
  };

  try {
    await setCache(cacheKey, stats, 60);
  } catch (redisError) {
    logger.warn(
      { err: redisError.message },
      "Redis dashboard cache write failed",
    );
  }

  return stats;
};

module.exports = {
  getDashboardStats,
};
