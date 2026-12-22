const jwt = require("jsonwebtoken");
const { isTokenBlacklisted } = require("../../shared/config/redis");
const { logger } = require("../../shared/utils/logger");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    let token;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue",
      });
    }

    const details = jwt.verify(token, process.env.JWT_SECRET);

    try {
      const blacklistKey = details.jti || token;
      const blacklisted = await isTokenBlacklisted(blacklistKey);
      if (blacklisted) {
        return res.status(401).json({
          success: false,
          message: "You have been logged out. Please log in again.",
        });
      }
    } catch (redisError) {
      logger.warn({ err: redisError.message }, "Redis blacklist check failed");
    }

    req.user = details;
    req.token = token;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }
};

module.exports = authMiddleware;
