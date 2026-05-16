import http from "http";
import app from "./app.js";
import config from "./config/index.js";
import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { initSocket } from "./socket/index.js";
import logger from "./utils/logger.js";

const start = async () => {
  await connectDB();
  await connectRedis();

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(config.port, () => {
    logger.info(`Intellmeet API listening on port ${config.port} [${config.env}]`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down`);
    httpServer.close(() => process.exit(0));
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

start().catch((err) => {
  logger.error("Failed to start server:", err);
  process.exit(1);
});
