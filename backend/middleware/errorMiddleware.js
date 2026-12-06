const errorMiddleware = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const isMulterError = error.name === "MulterError";
  const statusCode =
    error.statusCode ||
    error.status ||
    (isMulterError
      ? error.code === "LIMIT_FILE_SIZE"
        ? 413
        : 400
      : 500);

  if (statusCode >= 500) {
    console.error("Request Error:", error);
  }

  return res.status(statusCode).json({
    message:
      statusCode >= 500
        ? "Internal server error"
        : error.message || "Invalid request",
  });
};

module.exports = errorMiddleware;