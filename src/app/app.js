const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("../shared/config/swagger");
const { httpLogger } = require("../shared/utils/logger");

const app = express();

app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(httpLogger);
app.use(express.json({ limit: "1mb" }));

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const healthRouter = require("./routes/health");
const authRouter = require("./routes/auth");
const userRouter = require("./routes/user");
const tasksRouter = require("./routes/task");
const dashboardRouter = require("./routes/dashboard");
const projectRouter = require("./routes/project");
const aiRouter = require("./routes/ai");

app.use("/health", healthRouter);
app.use("/api/public/auth", authRouter);
app.use("/api/private/auth", authRouter);
app.use("/api/private/users", userRouter);
app.use("/api/private/tasks", tasksRouter);
app.use("/api/private/dashboard", dashboardRouter);
app.use("/api/private/projects", projectRouter);
app.use("/api/private/ai", aiRouter);

module.exports = app;
