const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const pino = require("pino");
const pinoHttp = require("pino-http");

const logsDir = path.join(process.cwd(), "logs");
fs.mkdirSync(logsDir, { recursive: true });

const logger = pino(
  { level: process.env.LOG_LEVEL || "info" },
  pino.multistream([
    { stream: process.stdout },
    {
      stream: pino.destination({
        dest: path.join(logsDir, "app.log"),
        mkdir: true,
        sync: true,
      }),
    },
  ]),
);

const httpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const requestId = req.headers["x-request-id"] || crypto.randomUUID();
    res.setHeader("X-Request-Id", requestId);
    return requestId;
  },
});

module.exports = {
  logger,
  httpLogger,
};
