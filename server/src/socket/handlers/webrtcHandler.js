export const registerWebRTCHandlers = (io, socket) => {
  const relay = (event) => {
    socket.on(event, ({ roomId, targetSocketId, payload }) => {
      if (targetSocketId) {
        io.to(targetSocketId).emit(event, {
          from: socket.id,
          userId: socket.user._id,
          payload,
        });
      } else {
        socket.to(`meeting:${roomId}`).emit(event, {
          from: socket.id,
          userId: socket.user._id,
          payload,
        });
      }
    });
  };

  relay("webrtc:offer");
  relay("webrtc:answer");
  relay("webrtc:ice-candidate");

  socket.on("webrtc:screen-share", ({ roomId, active }) => {
    socket.to(`meeting:${roomId}`).emit("webrtc:screen-share", {
      userId: socket.user._id,
      active,
    });
  });
};
