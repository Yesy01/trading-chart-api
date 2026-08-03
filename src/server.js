require("dotenv").config();

const { createApp } = require("./app");
const { createDatabase } = require("./db/database");
const {
  startMarketMonitor,
} = require("./services/marketMonitor");

const PORT = process.env.PORT || 3000;

const database = createDatabase();
const app = createApp(database);

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const marketMonitor = startMarketMonitor(database, {
  symbol: "BTC-USD",
});

function shutdown() {
  console.log("Shutting down application");

  marketMonitor.stop();

  server.close(() => {
    database.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
