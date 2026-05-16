import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/tokens.js";
import cacheService from "./cacheService.js";

const REFRESH_TOKEN_MAX = 5;
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString());
  const tokenHash = hashToken(refreshToken);

  user.refreshTokens = user.refreshTokens.filter(
    (t) => t.expiresAt > new Date()
  );
  user.refreshTokens.push({
    tokenHash,
    expiresAt: new Date(Date.now() + REFRESH_MS),
  });
  if (user.refreshTokens.length > REFRESH_TOKEN_MAX) {
    user.refreshTokens = user.refreshTokens.slice(-REFRESH_TOKEN_MAX);
  }

  user.lastLoginAt = new Date();
  await user.save();

  await cacheService.set(cacheService.sessionKey(user._id), { id: user._id, role: user.role }, 900);

  return { accessToken, refreshToken, user: user.toPublicJSON() };
};

export const register = async ({ name, email, password, role }) => {
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "Email already registered");

  const user = await User.create({
    name,
    email,
    password,
    role: role === "admin" ? "admin" : "member",
  });

  return issueTokens(user);
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new ApiError(403, "Account deactivated");

  return issueTokens(user);
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) throw new ApiError(401, "Refresh token required");

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid refresh token");
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) throw new ApiError(401, "User not found");

  const tokenHash = hashToken(refreshToken);
  const stored = user.refreshTokens.find((t) => t.tokenHash === tokenHash);
  if (!stored || stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token revoked or expired");
  }

  user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== tokenHash);
  return issueTokens(user);
};

export const logout = async (userId, refreshToken) => {
  const user = await User.findById(userId);
  if (!user) return;

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== tokenHash);
    await user.save();
  } else {
    user.refreshTokens = [];
    await user.save();
  }

  await cacheService.del(cacheService.sessionKey(userId));
};

export const findOrCreateGoogleUser = async (profile) => {
  let user = await User.findOne({
    $or: [{ googleId: profile.id }, { email: profile.emails[0].value }],
  });

  if (user) {
    if (!user.googleId) {
      user.googleId = profile.id;
      user.isEmailVerified = true;
      await user.save();
    }
    return issueTokens(user);
  }

  user = await User.create({
    name: profile.displayName,
    email: profile.emails[0].value,
    googleId: profile.id,
    isEmailVerified: true,
    password: undefined,
  });

  return issueTokens(user);
};

export default { register, login, refresh, logout, findOrCreateGoogleUser };
