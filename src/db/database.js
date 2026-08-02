const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

function createDatabase(databasePath = process.env.DB_PATH || "data/trading-alerts.db") {
  if (databasePath !== ":memory:") {
    const absolutePath = path.resolve(databasePath);
    const directory = path.dirname(absolutePath);

    fs.mkdirSync(directory, { recursive: true });
  }

  const database = new Database(databasePath);

  database.pragma("foreign_keys = ON");

  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      symbol TEXT NOT NULL,
      condition TEXT NOT NULL CHECK (condition IN ('above', 'below')),
      target_price REAL NOT NULL CHECK (target_price > 0),
      status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'triggered')),
      triggered_price REAL,
      triggered_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
    );
  `);

  return database;
}

module.exports = {
  createDatabase,
};
