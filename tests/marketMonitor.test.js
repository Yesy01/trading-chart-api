const {
  shouldTriggerAlert,
  evaluateAlerts,
} = require("../src/services/marketMonitor");

const {
  createDatabase,
} = require("../src/db/database");

describe("Market monitor", () => {
  test("triggers an above alert when the price reaches the target", () => {
    const alert = {
      condition: "above",
      target_price: 70000,
    };

    expect(shouldTriggerAlert(alert, 70000)).toBe(true);
    expect(shouldTriggerAlert(alert, 71000)).toBe(true);
    expect(shouldTriggerAlert(alert, 69000)).toBe(false);
  });

  test("triggers a below alert when the price reaches the target", () => {
    const alert = {
      condition: "below",
      target_price: 60000,
    };

    expect(shouldTriggerAlert(alert, 60000)).toBe(true);
    expect(shouldTriggerAlert(alert, 59000)).toBe(true);
    expect(shouldTriggerAlert(alert, 61000)).toBe(false);
  });

  test("updates qualifying active alerts in the database", () => {
    const database = createDatabase(":memory:");

    const userResult = database
      .prepare(`
        INSERT INTO users (email, password_hash)
        VALUES (?, ?)
      `)
      .run("monitor@example.com", "test-hash");

    database
      .prepare(`
        INSERT INTO alerts (
          user_id,
          symbol,
          condition,
          target_price
        )
        VALUES (?, ?, ?, ?)
      `)
      .run(
        userResult.lastInsertRowid,
        "BTC-USD",
        "above",
        60000,
      );

    evaluateAlerts(database, "BTC-USD", 65000);

    const alert = database
      .prepare("SELECT * FROM alerts WHERE id = 1")
      .get();

    expect(alert.status).toBe("triggered");
    expect(alert.triggered_price).toBe(65000);
    expect(alert.triggered_at).not.toBeNull();

    database.close();
  });
});
