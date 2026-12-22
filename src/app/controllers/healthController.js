const healthService = require("../services/healthService");
const errorHandler = require("../../shared/utils/errorHandler");

const getHealth = async (req, res) => {
  try {
    const { isHealthy, health } = await healthService.checkHealth();
    return res.status(isHealthy ? 200 : 503).json(health);
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = {
  getHealth,
};
