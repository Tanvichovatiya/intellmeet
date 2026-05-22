import Meeting from "../models/Meeting.js";
import Note from "../models/Note.js";
import MeetingSummary from "../models/MeetingSummary.js";
import ApiError from "../utils/ApiError.js";
import cacheService from "./cacheService.js";
import { paginatedResponse } from "../utils/pagination.js";

export const createMeeting = async (data, hostId) => {
  const meeting = await Meeting.create({ ...data, host: hostId });
  await Note.create({ meeting: meeting._id, team: data.team });
  await MeetingSummary.create({ meeting: meeting._id });
  await cacheService.del(cacheService.teamMeetingsKey(data.team));
  return meeting.populate("host", "name email avatar");
};

export const getMeetingById = async (id, useCache = true) => {
  const cacheKey = cacheService.meetingKey(id);
  if (useCache) {
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;
  }

  const meeting = await Meeting.findById(id)
    .populate("host", "name email avatar")
    .populate("team", "name slug")
    .lean();

  if (!meeting) throw new ApiError(404, "Meeting not found");
  await cacheService.set(cacheKey, meeting, 120);
  return meeting;
};

export const getMeetingByRoomId = async (roomId) => {
  const meeting = await Meeting.findOne({ roomId })
    .populate("host", "name email avatar")
    .lean();
  if (!meeting) throw new ApiError(404, "Meeting room not found");
  return meeting;
};

export const listMeetings = async (filter, { page, limit, skip }) => {
  const query = { ...filter };
  const [data, total] = await Promise.all([
    Meeting.find(query)
      .populate("host", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Meeting.countDocuments(query),
  ]);
  return paginatedResponse(data, total, page, limit);
};

export const updateMeeting = async (id, updates, userId) => {
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  if (meeting.host.toString() !== userId.toString()) {
    throw new ApiError(403, "Only the host can update this meeting");
  }

  Object.assign(meeting, updates);
  await meeting.save();
  await cacheService.del(cacheService.meetingKey(id));
  return meeting;
};

export const deleteMeeting = async (id, userId) => {
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  if (meeting.host.toString() !== userId.toString()) {
    throw new ApiError(403, "Only the host can delete this meeting");
  }

  meeting.status = "cancelled";
  await meeting.save();
  await cacheService.del(cacheService.meetingKey(id));
  return meeting;
};

export const startMeeting = async (id, userId) => {
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");

  meeting.status = "live";
  meeting.startedAt = new Date();
  await meeting.save();
  await cacheService.del(cacheService.meetingKey(id));
  return meeting;
};

export const endMeeting = async (id) => {
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");

  meeting.status = "ended";
  meeting.endedAt = new Date();
  if (meeting.startedAt) {
    meeting.durationMinutes = Math.round(
      (meeting.endedAt - meeting.startedAt) / 60000
    );
  }
  await meeting.save();
  await cacheService.del(cacheService.meetingKey(id));
  return meeting;
};

export const joinParticipant = async (meetingId, user, displayName) => {
  const meeting = await Meeting.findById(meetingId);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  if (meeting.status === "ended" || meeting.status === "cancelled") {
    throw new ApiError(400, "Meeting has ended");
  }
  if (meeting.participants.length >= meeting.maxParticipants) {
    throw new ApiError(403, "Meeting is at capacity");
  }

  const existing = meeting.participants.find(
    (p) => p.user?.toString() === user?._id?.toString()
  );
  if (!existing) {
    meeting.participants.push({
      user: user?._id,
      displayName: displayName || user?.name,
      joinedAt: new Date(),
    });
    await meeting.save();
    await cacheService.del(cacheService.meetingKey(meetingId));
  }
  return meeting;
};

export const getMeetingDashboard = async (userId, { page, limit, skip }) => {
  const filter = {
    $or: [{ host: userId }, { "participants.user": userId }],
    status: { $in: ["ended", "live"] },
  };

  const [meetings, total] = await Promise.all([
    Meeting.find(filter)
      .populate("host", "name avatar")
      .sort({ endedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Meeting.countDocuments(filter),
  ]);

  const ids = meetings.map((m) => m._id);
  const summaries = await MeetingSummary.find({ meeting: { $in: ids } }).lean();
  const summaryMap = Object.fromEntries(
    summaries.map((s) => [s.meeting.toString(), s])
  );

  const enriched = meetings.map((m) => ({
    ...m,
    summary: summaryMap[m._id.toString()] || null,
  }));

  return paginatedResponse(enriched, total, page, limit);
};
