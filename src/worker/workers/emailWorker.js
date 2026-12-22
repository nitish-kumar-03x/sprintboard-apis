const nodemailer = require("nodemailer");
const { Worker } = require("bullmq");
const { redisClient } = require("../../shared/config/redis");
const { logger } = require("../../shared/utils/logger");
const {
  startJobLog,
  completeJobLog,
  failJobLog,
} = require("../logs/workerLogService");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,
  family: 4,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const processEmailJob = async (job) => {
  const startTime = Date.now();
  const { to, subject, text, html } = job.data;

  const logId = await startJobLog({
    queueName: "email-queue",
    jobId: job.id,
    jobName: job.name,
    payload: { to, subject },
    attemptsMade: (job.attemptsMade || 0) + 1,
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
    });

    await completeJobLog(logId, Date.now() - startTime);
    logger.info({ jobId: job.id, to }, "Email sent");
  } catch (error) {
    await failJobLog(logId, error.message, Date.now() - startTime);
    throw error;
  }
};

const startEmailWorker = () => {
  const workerConnection = redisClient.duplicate();
  workerConnection.on("error", (err) => {
    logger.error({ err }, "BullMQ worker Redis error");
  });

  const emailWorker = new Worker("email-queue", processEmailJob, {
    connection: workerConnection,
  });

  emailWorker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, err }, "Email job failed");
  });

  return emailWorker;
};

module.exports = {
  startEmailWorker,
  processEmailJob,
};
