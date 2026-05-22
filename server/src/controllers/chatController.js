import * as chatService from "../services/chatService.js";
import Note from "../models/Note.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination } from "../utils/pagination.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const message = await chatService.sendMessage({
    meetingId: req.params.meetingId,
    senderId: req.user._id,
    content: req.body.content,
    type: req.body.type,
    metadata: req.body.metadata,
  });
  res.status(201).json({ success: true, message });
});

export const getMessages = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const result = await chatService.getMessages(req.params.meetingId, pagination);
  res.json({ success: true, ...result });
});

export const getNote = asyncHandler(async (req, res) => {
  let note = await Note.findOne({ meeting: req.params.meetingId });
  if (!note) {
    note = await Note.create({ meeting: req.params.meetingId, content: "" });
  }
  res.json({ success: true, note });
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { meeting: req.params.meetingId },
    { content: req.body.content, lastEditedBy: req.user._id },
    { upsert: true, new: true }
  );
  res.json({ success: true, note });
});
