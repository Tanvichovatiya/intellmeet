import * as chatService from "../../services/chatService.js";
import * as aiService from "../../services/aiService.js";

export const registerChatHandlers = (io, socket) => {
  socket.on("chat:message", async ({ meetingId, roomId, content, type }, callback) => {
    try {
      const message = await chatService.sendMessage({
        meetingId,
        senderId: socket.user._id,
        content,
        type,
      });

      const payload = {
        _id: message._id,
        meeting: meetingId,
        sender: message.sender,
        content: message.content,
        type: message.type,
        createdAt: message.createdAt,
      };

      io.to(`meeting:${roomId}`).emit("chat:message", payload);
      if (callback) callback({ success: true, message: payload });
    } catch (err) {
      if (callback) callback({ success: false, message: err.message });
    }
  });

  socket.on("notes:sync", async ({ meetingId, roomId, content }) => {
    const Note = (await import("../../models/Note.js")).default;
    const note = await Note.findOneAndUpdate(
      { meeting: meetingId },
      { content, lastEditedBy: socket.user._id },
      { upsert: true, new: true }
    );
    socket.to(`meeting:${roomId}`).emit("notes:updated", {
      content: note.content,
      lastEditedBy: socket.user._id,
      updatedAt: note.updatedAt,
    });
  });

  socket.on("transcript:chunk", async ({ meetingId, chunk }) => {
    await aiService.appendTranscript(meetingId, chunk);
  });
};
