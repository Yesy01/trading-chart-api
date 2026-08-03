process.env.JWT_SECRET = "test-secret-key";

const request = require("supertest");

const { createApp } = require("../src/app");
const { createDatabase } = require("../src/db/database");

async function registerAndLogin(app, email) {
  const password = "SecurePass123";

  await request(app)
    .post("/auth/register")
    .send({
      email,
      password,
    });

  const loginResponse = await request(app)
    .post("/auth/login")
    .send({
      email,
      password,
    });

  return loginResponse.body.token;
}

describe("Alerts API", () => {
  let database;
  let app;

  beforeEach(() => {
    database = createDatabase(":memory:");
    app = createApp(database);
  });

  afterEach(() => {
    database.close();
  });

  test("rejects access without authentication", async () => {
    const response = await request(app).get("/alerts");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  test("allows an authenticated user to create an alert", async () => {
    const token = await registerAndLogin(
      app,
      "owner@example.com",
    );

    const response = await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        symbol: "BTC-USD",
        condition: "above",
        targetPrice: 70000,
      });

    expect(response.status).toBe(201);
    expect(response.body.alert.symbol).toBe("BTC-USD");
    expect(response.body.alert.status).toBe("active");
  });

  test("rejects invalid alert input", async () => {
    const token = await registerAndLogin(
      app,
      "validation@example.com",
    );

    const response = await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        symbol: "",
        condition: "around",
        targetPrice: -10,
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });

  test("returns only alerts belonging to the authenticated user", async () => {
    const firstToken = await registerAndLogin(
      app,
      "first@example.com",
    );

    const secondToken = await registerAndLogin(
      app,
      "second@example.com",
    );

    await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${firstToken}`)
      .send({
        symbol: "BTC-USD",
        condition: "above",
        targetPrice: 70000,
      });

    await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${secondToken}`)
      .send({
        symbol: "ETH-USD",
        condition: "below",
        targetPrice: 2000,
      });

    const response = await request(app)
      .get("/alerts")
      .set("Authorization", `Bearer ${firstToken}`);

    expect(response.status).toBe(200);
    expect(response.body.alerts).toHaveLength(1);
    expect(response.body.alerts[0].symbol).toBe("BTC-USD");
  });

  test("prevents one user from accessing another user's alert", async () => {
    const ownerToken = await registerAndLogin(
      app,
      "alert-owner@example.com",
    );

    const otherToken = await registerAndLogin(
      app,
      "other-user@example.com",
    );

    const createResponse = await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        symbol: "BTC-USD",
        condition: "above",
        targetPrice: 70000,
      });

    const alertId = createResponse.body.alert.id;

    const response = await request(app)
      .get(`/alerts/${alertId}`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Alert not found");
  });

  test("allows an owner to update and delete their alert", async () => {
    const token = await registerAndLogin(
      app,
      "update@example.com",
    );

    const createResponse = await request(app)
      .post("/alerts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        symbol: "BTC-USD",
        condition: "above",
        targetPrice: 70000,
      });

    const alertId = createResponse.body.alert.id;

    const updateResponse = await request(app)
      .patch(`/alerts/${alertId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        targetPrice: 75000,
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.alert.targetPrice).toBe(75000);

    const deleteResponse = await request(app)
      .delete(`/alerts/${alertId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteResponse.status).toBe(200);

    const retrieveResponse = await request(app)
      .get(`/alerts/${alertId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(retrieveResponse.status).toBe(404);
  });
});
