const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "Apsi_updated.html"));
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  socket.on("joinRoom", (roomCode) => {
    if (!rooms[roomCode]) {
      rooms[roomCode] = [];
    }

    if (rooms[roomCode].length >= 4) {
      socket.emit("roomFull");
      return;
    }

    rooms[roomCode].push(socket.id);
    socket.join(roomCode);

    io.to(roomCode).emit("playersUpdate", {
      count: rooms[roomCode].length
    });
  });

  socket.on("disconnect", () => {
    for (const code in rooms) {
      rooms[code] = rooms[code].filter(id => id !== socket.id);

      if (rooms[code].length === 0) {
        delete rooms[code];
      } else {
        io.to(code).emit("playersUpdate", {
          count: rooms[code].length
        });
      }
    }
  });
});

server.listen(3000, () => {
  console.log("Apsi server running on port 3000");
});