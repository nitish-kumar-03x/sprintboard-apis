const { Queue } = require("bullmq");
const { redisClient, isRedisReady } = require("../config/redis");
const { logger } = require("../utils/logger");

const emailQueue = new Queue("email-queue", {
  connection: redisClient,
});

const enqueueEmail = async (options) => {
  if (!isRedisReady()) {
    logger.warn({ to: options.to }, "Redis unavailable: skipping email queue");
    return false;
  }

  await emailQueue.add("send-email", options, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  });

  return true;
};

const sendLoginNotification = async (email, name) =>
  enqueueEmail({
    to: email,
    subject: "Security Alert: New Login to Your Account",
    text: `Hello ${name},\n\nWe detected a new login to your account. If this was you, you can safely ignore this email.\n\nIf you did not log in, please contact support immediately.\n\nBest,\nThe Sprintboard Team`,
    html: `<p>Hello ${name},</p><p>We detected a new login to your account. If this was you, you can safely ignore this email.</p><p>If you did not log in, please contact support immediately.</p><p>Best,<br>The Sprintboard Team</p>`,
  });

const sendOTPEmail = async (email, name, otp) =>
  enqueueEmail({
    to: email,
    subject: "Your Password Reset OTP",
    text: `Hello ${name},\n\nYour OTP for password reset is: ${otp}\n\nThis OTP is valid for 15 minutes.\n\nBest,\nThe Sprintboard Team`,
    html: `<p>Hello ${name},</p><p>Your OTP for password reset is: <strong>${otp}</strong></p><p>This OTP is valid for 15 minutes.</p><p>Best,<br>The Sprintboard Team</p>`,
  });

module.exports = {
  emailQueue,
  enqueueEmail,
  sendLoginNotification,
  sendOTPEmail,
};
