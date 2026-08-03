const WebSocket = require("ws");

function shouldTriggerAlert(alert, currentPrice) {
  if (alert.condition === "above") {
    return currentPrice >= alert.target_price;
  }

  if (alert.condition === "below") {
    return currentPrice <= alert.target_price;
  }

  return false;
}

function evaluateAlerts(database, symbol, currentPrice) {
  const activeAlerts = database
    .prepare(`
      SELECT *
      FROM alerts
      WHERE symbol = ?
        AND status = 'active'
    `)
    .all(symbol);

  const updateAlert = database.prepare(`
    UPDATE alerts
    SET
      status = 'triggered',
      triggered_price = ?,
      triggered_at = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
      AND status = 'active'
  `);

  for (const alert of activeAlerts) {
    if (shouldTriggerAlert(alert, currentPrice)) {
      updateAlert.run(currentPrice, alert.id);

      console.log(
        `Alert ${alert.id} triggered: ${symbol} at ${currentPrice}`,
      );
    }
  }
}

function startMarketMonitor(database, options = {}) {
  const symbol = options.symbol || "BTC-USD";
  const reconnectDelay = options.reconnectDelay || 5000;

  let socket;
  let reconnectTimer;
  let stopped = false;

  function connect() {
    const url = "wss://ws-feed.exchange.coinbase.com";

    console.log(`Connecting to Coinbase market stream: ${symbol}`);

    socket = new WebSocket(url);

    socket.on("open", () => {
      const subscription = {
        type: "subscribe",
        product_ids: [symbol],
        channels: ["ticker"],
      };

      socket.send(JSON.stringify(subscription));

      console.log(`Connected to live ${symbol} market data`);
    });

    socket.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (
          message.type !== "ticker" ||
          message.product_id !== symbol
        ) {
          return;
        }

        const currentPrice = Number(message.price);

        if (!Number.isFinite(currentPrice)) {
          return;
        }

        evaluateAlerts(database, symbol, currentPrice);
      } catch (error) {
        console.error(
          "Failed to process market message:",
          error.message,
        );
      }
    });

    socket.on("error", (error) => {
      console.error("Market WebSocket error:", error.message);
    });

    socket.on("close", () => {
      console.log("Market WebSocket connection closed");

      if (!stopped) {
        reconnectTimer = setTimeout(connect, reconnectDelay);
      }
    });
  }

  function stop() {
    stopped = true;
    clearTimeout(reconnectTimer);

    if (
      socket &&
      (socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING)
    ) {
      socket.close();
    }
  }

  connect();

  return {
    stop,
  };
}

module.exports = {
  shouldTriggerAlert,
  evaluateAlerts,
  startMarketMonitor,
};
