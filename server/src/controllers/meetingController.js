import * as meetingService from "../services/meetingService.js";
import * as aiService from "../services/aiService.js";
import MeetingSummary from "../models/MeetingSummary.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination } from "../utils/pagination.js";

export const createMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.createMeeting(req.body, req.user._id);
  res.status(201).json({ success: true, meeting });
});

export const listMeetings = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const filter = {};
  if (req.query.team) filter.team = req.query.team;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.host) filter.host = req.query.host;
  const result = await meetingService.listMeetings(filter, pagination);
  res.json({ success: true, ...result });
});

export const getMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.getMeetingById(req.params.id);
  res.json({ success: true, meeting });
});

export const getMeetingByRoom = asyncHandler(async (req, res) => {
  const meeting = await meetingService.getMeetingByRoomId(req.params.roomId);
  res.json({ success: true, meeting });
});

export const updateMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.updateMeeting(req.params.id, req.body, req.user._id);
  res.json({ success: true, meeting });
});

export const deleteMeeting = asyncHandler(async (req, res) => {
  await meetingService.deleteMeeting(req.params.id, req.user._id);
  res.json({ success: true, message: "Meeting cancelled" });
});

export const startMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.startMeeting(req.params.id, req.user._id);
  res.json({ success: true, meeting });
});

export const endMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.endMeeting(req.params.id);
  res.json({ success: true, meeting });
});

export const joinMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.joinParticipant(
    req.params.id,
    req.user,
    req.body.displayName
  );
  res.json({ success: true, meeting });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const pagination = getPagination(req.query);
  const result = await meetingService.getMeetingDashboard(req.user._id, pagination);
  res.json({ success: true, ...result });
});

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await MeetingSummary.findOne({ meeting: req.params.id }).lean();
  res.json({ success: true, summary });
});

export const generateAI = asyncHandler(async (req, res) => {
  const summary = await aiService.generateMeetingIntelligence(
    req.params.id,
    req.body.transcript
  );
  res.json({ success: true, summary });
});
