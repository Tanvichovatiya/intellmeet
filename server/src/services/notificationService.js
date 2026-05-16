import Notification from "../models/Notification.js";
import { paginatedResponse } from "../utils/pagination.js";

export const createNotification = async ({ userId, type, title, body, data }) => {
  return Notification.create({ user: userId, type, title, body, data });
};

export const listNotifications = async (userId, pagination, unreadOnly = false) => {
  const filter = { user: userId };
  if (unreadOnly) filter.read = false;

  const [data, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Notification.countDocuments(filter),
  ]);
  return paginatedResponse(data, total, pagination.page, pagination.limit);
};

export const markRead = async (userId, notificationIds) => {
  await Notification.updateMany(
    { user: userId, _id: { $in: notificationIds } },
    { read: true }
  );
};

export const markAllRead = async (userId) => {
  await Notification.updateMany({ user: userId, read: false }, { read: true });
};
