const express = require("express");
const { Server } = require("socket.io");
const cors = require("cors");
const http = require("http");
const path = require("path");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.static(path.join(__dirname, "dist"))); // serve frontend build

// ✅ Create socket.io server and allow CORS for frontend
const io = new Server(server, {
  cors: {
    origin: "*", // you can restrict this later to your frontend URL
    methods: ["GET", "POST"],
  },
});

// ✅ Fallback route — for React Router
app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });

  

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // Join room
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`👥 ${socket.id} joined room: ${room}`);
  });

  // Handle chat message
  socket.on("send-msg", ({ msg, room, sender }) => {
    io.to(room).emit("receive-msg", { msg, sender });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// ✅ Use process.env.PORT for deployment
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
