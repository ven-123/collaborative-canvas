const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { joinRoom, leaveRoom } = require("./rooms");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("client"));

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-room", (roomId, user) => {
    joinRoom(roomId, socket, user, io);
  });

  socket.on("disconnect", () => {
    leaveRoom(socket, io);
  });
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
