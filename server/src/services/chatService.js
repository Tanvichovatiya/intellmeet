import Message from "../models/Message.js";
import { paginatedResponse } from "../utils/pagination.js";

export const sendMessage = async ({ meetingId, senderId, content, type, metadata }) => {
  const message = await Message.create({
    meeting: meetingId,
    sender: senderId,
    content,
    type: type || "text",
    metadata,
  });
  return message.populate("sender", "name avatar");
};

export const getMessages = async (meetingId, pagination) => {
  const filter = { meeting: meetingId };
  const [data, total] = await Promise.all([
    Message.find(filter)
      .populate("sender", "name avatar")
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Message.countDocuments(filter),
  ]);
  return paginatedResponse(data.reverse(), total, pagination.page, pagination.limit);
};
