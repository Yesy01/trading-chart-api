const express = require("express");
const { createDatabase } = require("./db/database");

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

  return app;
}

module.exports = {
  createApp,
};
