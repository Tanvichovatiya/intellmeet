export const registerNotificationHandlers = (socket) => {
  socket.join(`user:${socket.user._id}`);

  socket.on("notification:read", ({ ids }) => {
    socket.emit("notification:ack", { ids });
  });
};
