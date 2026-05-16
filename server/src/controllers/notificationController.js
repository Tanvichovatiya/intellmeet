import * as notificationService from "../services/notificationService.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination } from "../utils/pagination.js";

export const list = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const result = await notificationService.listNotifications(
    req.user._id,
    pagination,
    req.query.unreadOnly === "true"
  );
  res.json({ success: true, ...result });
});

export const markRead = asyncHandler(async (req, res) => {
  await notificationService.markRead(req.user._id, req.body.ids || []);
  res.json({ success: true });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user._id);
  res.json({ success: true });
});
