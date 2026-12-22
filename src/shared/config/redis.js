const IORedis = require("ioredis");
const dotenv = require("dotenv");
const path = require("path");
const { logger } = require("../utils/logger");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const redisClient = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

redisClient.on("error", (err) => {
  logger.error({ err: err.message || err.code }, "Redis client error");
});

const isRedisReady = () => redisClient.status === "ready";

const getCache = async (key) => {
  if (!isRedisReady()) return null;
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
};

const setCache = async (key, value, ttlSeconds = 60) => {
  if (!isRedisReady()) return;
  await redisClient.set(key, JSON.stringify(value), "EX", ttlSeconds);
};

const deleteCache = async (key) => {
  if (!isRedisReady()) return;
  await redisClient.del(key);
};

const setOtp = async (email, hashedOtp, ttlSeconds = 900) => {
  await redisClient.set(`otp:${email}`, hashedOtp, "EX", ttlSeconds);
};

const getOtp = async (email) => redisClient.get(`otp:${email}`);

const deleteOtp = async (email) => redisClient.del(`otp:${email}`);

const blacklistToken = async (keySuffix, ttlSeconds) => {
  if (!isRedisReady() || ttlSeconds <= 0) return;
  await redisClient.set(`blacklist:${keySuffix}`, "revoked", "EX", ttlSeconds);
};

const isTokenBlacklisted = async (keySuffix) => {
  if (!isRedisReady()) return false;
  const result = await redisClient.get(`blacklist:${keySuffix}`);
  return Boolean(result);
};

module.exports = {
  redisClient,
  isRedisReady,
  getCache,
  setCache,
  deleteCache,
  setOtp,
  getOtp,
  deleteOtp,
  blacklistToken,
  isTokenBlacklisted,
};
