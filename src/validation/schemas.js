const { z } = require("zod");

const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email("A valid email address is required")
    .transform((email) => email.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password must contain at most 72 characters"),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("A valid email address is required")
    .transform((email) => email.toLowerCase()),

  password: z.string().min(1, "Password is required"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
