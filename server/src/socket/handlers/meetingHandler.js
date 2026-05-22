import * as meetingService from "../../services/meetingService.js";
import * as notificationService from "../../services/notificationService.js";
import logger from "../../utils/logger.js";

export const registerMeetingHandlers = (io, socket) => {
  socket.on("meeting:join", async ({ roomId, displayName }, callback) => {
    try {
      const meeting = await meetingService.getMeetingByRoomId(roomId);
      await meetingService.joinParticipant(meeting._id, socket.user, displayName);

      const room = `meeting:${roomId}`;
      socket.join(room);
      socket.meetingRoomId = roomId;

      socket.to(room).emit("meeting:participant-joined", {
        userId: socket.user._id,
        name: displayName || socket.user.name,
        socketId: socket.id,
      });

      const participants = await io.in(room).fetchSockets();
      if (callback) {
        callback({
          success: true,
          meeting,
          participantCount: participants.length,
        });
      }
    } catch (err) {
      logger.error("meeting:join", err.message);
      if (callback) callback({ success: false, message: err.message });
    }
  });

  socket.on("meeting:leave", async ({ roomId }) => {
    const room = `meeting:${roomId}`;
    socket.leave(room);
    socket.to(room).emit("meeting:participant-left", {
      userId: socket.user._id,
      socketId: socket.id,
    });
  });

  socket.on("meeting:start", async ({ meetingId }, callback) => {
    try {
      const meeting = await meetingService.startMeeting(meetingId, socket.user._id);
      io.to(`meeting:${meeting.roomId}`).emit("meeting:started", { meetingId, roomId: meeting.roomId });

      const meetingDoc = await meetingService.getMeetingById(meetingId, false);
      for (const p of meetingDoc.participants || []) {
        if (p.user && p.user.toString() !== socket.user._id.toString()) {
          await notificationService.createNotification({
            userId: p.user,
            type: "meeting_started",
            title: "Meeting started",
            body: `${meeting.title} is now live`,
            data: { meetingId, roomId: meeting.roomId },
          });
          io.to(`user:${p.user}`).emit("notification:new", {
            type: "meeting_started",
            meetingId,
          });
        }
      }

      if (callback) callback({ success: true, meeting });
    } catch (err) {
      if (callback) callback({ success: false, message: err.message });
    }
  });

  socket.on("meeting:end", async ({ meetingId }, callback) => {
    try {
      const meeting = await meetingService.endMeeting(meetingId);
      io.to(`meeting:${meeting.roomId}`).emit("meeting:ended", { meetingId });
      if (callback) callback({ success: true });
    } catch (err) {
      if (callback) callback({ success: false, message: err.message });
    }
  });
};
