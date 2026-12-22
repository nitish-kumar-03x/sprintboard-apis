const errorHandler = (error, res) => {
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === "production";

  const message =
    statusCode === 500 && isProduction
      ? "Internal Server Error"
      : error.message || "Internal Server Error";

  return res.status(statusCode).json({
    success: false,
    message,
    statusCode,
    ...(!isProduction && error.stack ? { stack: error.stack } : {}),
  });
};

module.exports = errorHandler;
