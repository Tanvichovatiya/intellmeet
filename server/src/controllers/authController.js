import * as authService from "../services/authService.js";
import { setAuthCookies, clearAuthCookies } from "../utils/setTokenCookies.js";
import asyncHandler from "../utils/asyncHandler.js";

const sendAuthResponse = (res, statusCode, tokens) => {
  setAuthCookies(res, tokens);
  res.status(statusCode).json({
    success: true,
    user: tokens.user,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
};

export const register = asyncHandler(async (req, res) => {
  const tokens = await authService.register(req.body);
  sendAuthResponse(res, 201, tokens);
});

export const login = asyncHandler(async (req, res) => {
  const tokens = await authService.login(req.body);
  sendAuthResponse(res, 200, tokens);
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  const tokens = await authService.refresh(refreshToken);
  sendAuthResponse(res, 200, tokens);
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
  await authService.logout(req.user._id, refreshToken);
  clearAuthCookies(res);
  res.json({ success: true, message: "Logged out" });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toPublicJSON() });
});

export const googleCallback = asyncHandler(async (req, res) => {
  setAuthCookies(res, req.user);
  res.redirect(`${process.env.CLIENT_URL}/auth/callback?success=1`);
});
