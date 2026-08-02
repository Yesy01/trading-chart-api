const express = require("express");

const app = express();

// Allow Express to read JSON request bodies
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Trading Alert API is running",
  });
});

module.exports = app;
