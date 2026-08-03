process.env.JWT_SECRET = "test-secret-key";

const request = require("supertest");

const { createApp } = require("../src/app");
const { createDatabase } = require("../src/db/database");

describe("Authentication API", () => {
  let database;
  let app;

  beforeEach(() => {
    database = createDatabase(":memory:");
    app = createApp(database);
  });

  afterEach(() => {
    database.close();
  });

  test("registers a user with valid details", async () => {
    const response = await request(app)
      .post("/auth/register")
      .send({
        email: "test@example.com",
        password: "SecurePass123",
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe("test@example.com");
    expect(response.body.user).not.toHaveProperty("password");
    expect(response.body.user).not.toHaveProperty("password_hash");
  });

  test("rejects an invalid email and short password", async () => {
    const response = await request(app)
      .post("/auth/register")
      .send({
        email: "not-an-email",
        password: "short",
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });

  test("prevents duplicate registration", async () => {
    const user = {
      email: "duplicate@example.com",
      password: "SecurePass123",
    };

    await request(app).post("/auth/register").send(user);

    const response = await request(app)
      .post("/auth/register")
      .send(user);

    expect(response.status).toBe(409);
  });

  test("logs in a registered user and returns a token", async () => {
    const user = {
      email: "login@example.com",
      password: "SecurePass123",
    };

    await request(app).post("/auth/register").send(user);

    const response = await request(app)
      .post("/auth/login")
      .send(user);

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(typeof response.body.token).toBe("string");
  });

  test("rejects an incorrect password", async () => {
    await request(app)
      .post("/auth/register")
      .send({
        email: "secure@example.com",
        password: "SecurePass123",
      });

    const response = await request(app)
      .post("/auth/login")
      .send({
        email: "secure@example.com",
        password: "WrongPassword",
      });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Invalid email or password");
  });
});
