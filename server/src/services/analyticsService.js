import Meeting from "../models/Meeting.js";
import Task from "../models/Task.js";
import Message from "../models/Message.js";

export const getTeamAnalytics = async (teamId, fromDate, toDate) => {
  const dateFilter = {};
  if (fromDate || toDate) {
    dateFilter.createdAt = {};
    if (fromDate) dateFilter.createdAt.$gte = new Date(fromDate);
    if (toDate) dateFilter.createdAt.$lte = new Date(toDate);
  }

  const meetingFilter = { team: teamId, ...dateFilter };

  const [meetingStats, taskStats, messageCount] = await Promise.all([
    Meeting.aggregate([
      { $match: meetingFilter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalDuration: { $sum: "$durationMinutes" },
          avgParticipants: { $avg: { $size: "$participants" } },
        },
      },
    ]),
    Task.aggregate([
      { $match: { team: teamId, ...dateFilter } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Message.countDocuments({
      meeting: {
        $in: await Meeting.find(meetingFilter).distinct("_id"),
      },
    }),
  ]);

  const meetingsByWeek = await Meeting.aggregate([
    { $match: meetingFilter },
    {
      $group: {
        _id: { $week: "$createdAt" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return {
    meetings: meetingStats,
    tasks: taskStats,
    totalMessages: messageCount,
    meetingsByWeek,
    generatedAt: new Date().toISOString(),
  };
};

export const getUserAnalytics = async (userId) => {
  const [hosted, participated, tasksAssigned, tasksDone] = await Promise.all([
    Meeting.countDocuments({ host: userId }),
    Meeting.countDocuments({ "participants.user": userId }),
    Task.countDocuments({ assignee: userId }),
    Task.countDocuments({ assignee: userId, status: "done" }),
  ]);

  return {
    meetingsHosted: hosted,
    meetingsParticipated: participated,
    tasksAssigned,
    tasksCompleted: tasksDone,
    taskCompletionRate: tasksAssigned ? Math.round((tasksDone / tasksAssigned) * 100) : 0,
  };
};
