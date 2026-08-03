const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  registerSchema,
  loginSchema,
} = require("../validation/schemas");

function createAuthRouter(database) {
  const router = express.Router();

  router.post("/register", async (req, res, next) => {
    try {
      const validation = registerSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      const { email, password } = validation.data;

      const existingUser = database
        .prepare("SELECT id FROM users WHERE email = ?")
        .get(email);

      if (existingUser) {
        return res.status(409).json({
          error: "An account with this email already exists",
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const result = database
        .prepare(`
          INSERT INTO users (email, password_hash)
          VALUES (?, ?)
        `)
        .run(email, passwordHash);

      return res.status(201).json({
        message: "User registered successfully",
        user: {
          id: result.lastInsertRowid,
          email,
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.post("/login", async (req, res, next) => {
    try {
      const validation = loginSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      const { email, password } = validation.data;

      const user = database
        .prepare(`
          SELECT id, email, password_hash
          FROM users
          WHERE email = ?
        `)
        .get(email);

      if (!user) {
        return res.status(401).json({
          error: "Invalid email or password",
        });
      }

      const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash,
      );

      if (!passwordMatches) {
        return res.status(401).json({
          error: "Invalid email or password",
        });
      }

      const token = jwt.sign(
        {
          sub: user.id,
          email: user.email,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "1h",
        },
      );

      return res.status(200).json({
        message: "Login successful",
        token,
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = {
  createAuthRouter,
};
