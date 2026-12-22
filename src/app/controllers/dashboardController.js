const dashboardService = require("../services/dashboardService");
const sendResponse = require("../../shared/utils/responseHandler");
const errorHandler = require("../../shared/utils/errorHandler");

const getDashboard = async (req, res) => {
  try {
    const data = await dashboardService.getDashboardStats(req.user.id);
    return sendResponse(
      res,
      200,
      true,
      "Dashboard data fetched successfully",
      data,
    );
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = {
  getDashboard,
};
