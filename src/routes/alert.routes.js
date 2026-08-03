const express = require("express");

const { authenticate } = require("../middleware/auth");
const {
  createAlertSchema,
  updateAlertSchema,
} = require("../validation/schemas");

function formatValidationError(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

function mapAlert(alert) {
  return {
    id: alert.id,
    symbol: alert.symbol,
    condition: alert.condition,
    targetPrice: alert.target_price,
    status: alert.status,
    triggeredPrice: alert.triggered_price,
    triggeredAt: alert.triggered_at,
    createdAt: alert.created_at,
    updatedAt: alert.updated_at,
  };
}

function createAlertRouter(database) {
  const router = express.Router();

  router.use(authenticate);

  router.post("/", (req, res, next) => {
    try {
      const validation = createAlertSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: formatValidationError(validation.error),
        });
      }

      const { symbol, condition, targetPrice } = validation.data;

      const result = database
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
          req.user.id,
          symbol,
          condition,
          targetPrice,
        );

      const alert = database
        .prepare(`
          SELECT *
          FROM alerts
          WHERE id = ? AND user_id = ?
        `)
        .get(result.lastInsertRowid, req.user.id);

      return res.status(201).json({
        message: "Alert created successfully",
        alert: mapAlert(alert),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get("/", (req, res, next) => {
    try {
      const alerts = database
        .prepare(`
          SELECT *
          FROM alerts
          WHERE user_id = ?
          ORDER BY created_at DESC, id DESC
        `)
        .all(req.user.id);

      return res.status(200).json({
        alerts: alerts.map(mapAlert),
      });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", (req, res, next) => {
    try {
      const alertId = Number(req.params.id);

      if (!Number.isInteger(alertId) || alertId <= 0) {
        return res.status(400).json({
          error: "Alert ID must be a positive integer",
        });
      }

      const alert = database
        .prepare(`
          SELECT *
          FROM alerts
          WHERE id = ? AND user_id = ?
        `)
        .get(alertId, req.user.id);

      if (!alert) {
        return res.status(404).json({
          error: "Alert not found",
        });
      }

      return res.status(200).json({
        alert: mapAlert(alert),
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", (req, res, next) => {
    try {
      const alertId = Number(req.params.id);

      if (!Number.isInteger(alertId) || alertId <= 0) {
        return res.status(400).json({
          error: "Alert ID must be a positive integer",
        });
      }

      const validation = updateAlertSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          error: "Validation failed",
          details: formatValidationError(validation.error),
        });
      }

      const existingAlert = database
        .prepare(`
          SELECT *
          FROM alerts
          WHERE id = ? AND user_id = ?
        `)
        .get(alertId, req.user.id);

      if (!existingAlert) {
        return res.status(404).json({
          error: "Alert not found",
        });
      }

      const symbol =
        validation.data.symbol ?? existingAlert.symbol;

      const condition =
        validation.data.condition ?? existingAlert.condition;

      const targetPrice =
        validation.data.targetPrice ?? existingAlert.target_price;

      database
        .prepare(`
          UPDATE alerts
          SET
            symbol = ?,
            condition = ?,
            target_price = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ? AND user_id = ?
        `)
        .run(
          symbol,
          condition,
          targetPrice,
          alertId,
          req.user.id,
        );

      const updatedAlert = database
        .prepare(`
          SELECT *
          FROM alerts
          WHERE id = ? AND user_id = ?
        `)
        .get(alertId, req.user.id);

      return res.status(200).json({
        message: "Alert updated successfully",
        alert: mapAlert(updatedAlert),
      });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", (req, res, next) => {
    try {
      const alertId = Number(req.params.id);

      if (!Number.isInteger(alertId) || alertId <= 0) {
        return res.status(400).json({
          error: "Alert ID must be a positive integer",
        });
      }

      const result = database
        .prepare(`
          DELETE FROM alerts
          WHERE id = ? AND user_id = ?
        `)
        .run(alertId, req.user.id);

      if (result.changes === 0) {
        return res.status(404).json({
          error: "Alert not found",
        });
      }

      return res.status(200).json({
        message: "Alert deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = {
  createAlertRouter,
};
