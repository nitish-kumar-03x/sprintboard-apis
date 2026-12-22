const pool = require("../../shared/config/database");
const { logger } = require("../../shared/utils/logger");

const startJobLog = async ({
  queueName,
  jobId,
  jobName,
  payload = null,
  attemptsMade = 1,
}) => {
  try {
    const [result] = await pool.query(
      `INSERT INTO WorkerLogs (queueName, jobId, jobName, status, payload, attemptsMade, startedAt)
       VALUES (?, ?, ?, 'PROCESSING', ?, ?, ?)`,
      [
        queueName,
        jobId ? String(jobId) : null,
        jobName,
        payload ? JSON.stringify(payload) : null,
        attemptsMade,
        new Date(),
      ],
    );
    return result.insertId;
  } catch (error) {
    logger.error({ err: error }, "Failed to create worker log");
    return null;
  }
};

const completeJobLog = async (logId, durationMs) => {
  if (!logId) return;
  try {
    await pool.query(
      `UPDATE WorkerLogs
       SET status = 'COMPLETED', finishedAt = ?, durationMs = ?
       WHERE id = ?`,
      [new Date(), durationMs, logId],
    );
  } catch (error) {
    logger.error({ err: error, logId }, "Failed to update completed worker log");
  }
};

const failJobLog = async (logId, errorMessage, durationMs) => {
  if (!logId) return;
  try {
    await pool.query(
      `UPDATE WorkerLogs
       SET status = 'FAILED', errorMessage = ?, finishedAt = ?, durationMs = ?
       WHERE id = ?`,
      [errorMessage, new Date(), durationMs, logId],
    );
  } catch (error) {
    logger.error({ err: error, logId }, "Failed to update failed worker log");
  }
};

module.exports = {
  startJobLog,
  completeJobLog,
  failJobLog,
};
