const { createState } = require("./drawing-state");

const rooms = new Map();

function joinRoom(roomId, socket, user, io) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, createState());
  }

  const room = rooms.get(roomId);

  socket.join(roomId);
  socket.data.roomId = roomId;
  socket.data.user = user;

  room.users[socket.id] = user;

  socket.emit("init-state", room.history);
  io.to(roomId).emit("users-update", room.users);

  socket.on("stroke-commit", (stroke) => {
    stroke.version = Date.now() + Math.random();
    room.history.push(stroke);
    io.to(roomId).emit("stroke-add", stroke);
  });

  socket.on("stroke-live", (data) => {
    socket.to(roomId).emit("stroke-live", data);
  });

  socket.on("cursor", (data) => {
    socket.to(roomId).emit("cursor", {
      id: socket.id,
      ...data
    });
  });

  socket.on("undo", () => {
    const removed = room.history.pop();
    if (!removed) return;

    room.redo.push(removed);
    io.to(roomId).emit("stroke-remove", removed.id);
  });

  socket.on("redo", () => {
    const restored = room.redo.pop();
    if (!restored) return;

    room.history.push(restored);
    io.to(roomId).emit("stroke-add", restored);
  });
}

function leaveRoom(socket, io) {
  const roomId = socket.data.roomId;
  if (!roomId || !rooms.has(roomId)) return;

  const room = rooms.get(roomId);
  delete room.users[socket.id];

  io.to(roomId).emit("users-update", room.users);
}

module.exports = { joinRoom, leaveRoom };
