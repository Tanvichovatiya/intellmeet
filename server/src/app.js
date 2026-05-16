import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import config from "./config/index.js";
import routes from "./routes/index.js";
import { globalLimiter } from "./middleware/rateLimiter.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

if (config.env !== "test") {
  app.use(morgan(config.env === "production" ? "combined" : "dev"));
}

app.use(globalLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    service: "intellmeet-api",
    env: config.env,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
