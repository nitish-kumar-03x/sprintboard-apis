const jwt = require("jsonwebtoken");
const redisClient = require("../config/redis");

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
      if (redisClient.isOpen) {
        const blacklistKey = details.jti
          ? `blacklist:${details.jti}`
          : `blacklist:${token}`;
        const isBlacklisted = await redisClient.get(blacklistKey);
        if (isBlacklisted) {
          return res.status(401).json({
            success: false,
            message: "You have been logged out. Please log in again.",
          });
        }
      }
    } catch (redisError) {
      console.warn("Redis error:", redisError.message);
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
