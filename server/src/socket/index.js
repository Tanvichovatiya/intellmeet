import { Server } from "socket.io";
import config from "../config/index.js";
import { socketAuth } from "./middleware/socketAuth.js";
import { registerMeetingHandlers } from "./handlers/meetingHandler.js";
import { registerWebRTCHandlers } from "./handlers/webrtcHandler.js";
import { registerChatHandlers } from "./handlers/chatHandler.js";
import { registerNotificationHandlers } from "./handlers/notificationHandler.js";
import logger from "../utils/logger.js";

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
    maxHttpBufferSize: 1e7,
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    logger.debug(`Socket connected: ${socket.user.email} (${socket.id})`);

    registerNotificationHandlers(socket);
    registerMeetingHandlers(io, socket);
    registerWebRTCHandlers(io, socket);
    registerChatHandlers(io, socket);

    socket.on("disconnect", () => {
      if (socket.meetingRoomId) {
        socket.to(`meeting:${socket.meetingRoomId}`).emit("meeting:participant-left", {
          userId: socket.user._id,
          socketId: socket.id,
        });
      }
    });
  });

  return io;
};

export default initSocket;
