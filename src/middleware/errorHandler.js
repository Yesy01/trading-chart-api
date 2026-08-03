function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Route not found",
  });
}

function errorHandler(error, req, res, next) {
  console.error(error);

  res.status(500).json({
    error: "An unexpected server error occurred",
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
