import mongoose from "mongoose";
import config from "./index.js";
import logger from "../utils/logger.js";

const connectDB = async () => {
  if (!config.mongoUri) {
    logger.error("MONGODB_URI is not defined");
    process.exit(1);
  }

  mongoose.set("strictQuery", true);

  const conn = await mongoose.connect(config.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

  logger.info(`MongoDB connected: ${conn.connection.host}`);
};

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

export default connectDB;
