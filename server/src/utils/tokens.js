import jwt from "jsonwebtoken";
import crypto from "crypto";
import config from "../config/index.js";

export const signAccessToken = (userId, role) =>
  jwt.sign({ sub: userId, role }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpire,
  });

export const signRefreshToken = (userId) =>
  jwt.sign({ sub: userId, type: "refresh" }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpire,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, config.jwt.accessSecret);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, config.jwt.refreshSecret);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const generateSecureToken = () => crypto.randomBytes(40).toString("hex");
