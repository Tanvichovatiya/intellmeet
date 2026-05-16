import Redis from "ioredis";
import config from "./index.js";
import logger from "../utils/logger.js";

let redis = null;
let redisDisabled = false;

export const getRedis = () => {
  if (!config.redis.enabled || redisDisabled) return null;
  return redis?.status === "ready" ? redis : null;
};

export const connectRedis = async () => {
  if (!config.redis.enabled) {
    logger.info("Redis disabled (REDIS_ENABLED=false)");
    return null;
  }

  if (redisDisabled) return null;

  redis = new Redis(config.redis.url, {
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null,
    reconnectOnError: () => false,
  });

  try {
    await redis.connect();
    logger.info("Redis connected");
    return redis;
  } catch (err) {
    redisDisabled = true;
    redis.disconnect();
    redis = null;
    logger.warn(
      `Redis unavailable — running without cache. Install Redis, use Redis Cloud URL, or set REDIS_ENABLED=false in .env (${err.message})`
    );
    return null;
  }
};

export default getRedis;
