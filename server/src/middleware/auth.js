import { verifyAccessToken } from "../utils/tokens.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new ApiError(401, "Not authorized — no access token");
  }

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.sub);

  if (!user || !user.isActive) {
    throw new ApiError(401, "User not found or deactivated");
  }

  req.user = user;
  req.userRole = user.role;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer")) return next();

  try {
    const token = header.split(" ")[1];
    const decoded = verifyAccessToken(token);
    req.user = await User.findById(decoded.sub);
  } catch {
    /* guest */
  }
  next();
});
