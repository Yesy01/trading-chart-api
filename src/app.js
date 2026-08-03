const express = require("express");

const { createDatabase } = require("./db/database");
const { createAuthRouter } = require("./routes/auth.routes");
const { createAlertRouter } = require("./routes/alert.routes");
const {
  notFoundHandler,
  errorHandler,
} = require("./middleware/errorHandler");

function createApp(database = createDatabase()) {
  const app = express();

  app.use(express.json());

  app.locals.database = database;

  app.get("/", (req, res) => {
    res.status(200).json({
      message: "Trading Alert API is running",
    });
  });

  app.get("/health", (req, res) => {
    res.status(200).json({
      status: "healthy",
    });
  });

  app.use("/auth", createAuthRouter(database));
  app.use("/alerts", createAlertRouter(database));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
