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

const createAlertSchema = z.object({
  symbol: z
    .string()
    .trim()
    .min(2, "Symbol must contain at least 2 characters")
    .max(20, "Symbol must contain at most 20 characters")
    .regex(
      /^[A-Za-z0-9-]+$/,
      "Symbol may contain only letters, numbers, and hyphens",
    )
    .transform((symbol) => symbol.toUpperCase()),

  condition: z.enum(["above", "below"], {
    message: "Condition must be either above or below",
  }),

  targetPrice: z
    .number()
    .positive("Target price must be greater than zero"),
});

const updateAlertSchema = createAlertSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided",
  );

module.exports = {
  registerSchema,
  loginSchema,
  createAlertSchema,
  updateAlertSchema,
};
