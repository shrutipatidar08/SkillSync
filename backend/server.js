
const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");


const Message = require("./models/Message");
const Student = require("./models/student");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const studentRoutes = require("./routes/studentRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH"]
  }
});

// Existing APIs
app.get("/", (req, res) => {
  res.send("Welcome to SkillSync Backend!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running!"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/chat", chatRoutes);

// Online users: userId -> Set of socket IDs
const onlineUsers = new Map();

// Authenticate Socket.IO connections
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id;
    next();

  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
  const studentExists = await Student.findById(decoded.id).select("_id");

if (!studentExists) {
  return next(new Error("Account no longer exists"));
}
});

io.on("connection", (socket) => {
  const userId = socket.userId;

  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  // Send online users to newly connected client
  socket.emit(
    "online_users",
    Array.from(onlineUsers.keys())
  );

  // Notify others that this user is online
  io.emit("user_online", userId);

  console.log("User connected:", userId);

  // Send message
  socket.on("send_message", async (data, callback) => {
    try {
      const receiverId = data?.receiverId;
      const text = data?.text?.trim();

      if (
        !receiverId ||
        !text ||
        text.length > 5000
      ) {
        return callback?.({
          success: false,
          message: "Invalid message"
        });
      }

      if (receiverId === userId) {
        return callback?.({
          success: false,
          message: "You cannot message yourself"
        });
      }

      const [sender, receiver] = await Promise.all([
        Student.findById(userId).select("connections"),
        Student.findById(receiverId).select("connections")
      ]);

      if (!sender || !receiver) {
        return callback?.({
          success: false,
          message: "Student not found"
        });
      }

      const isConnected =
        sender.connections.some(
          (id) => id.toString() === receiverId
        ) &&
        receiver.connections.some(
          (id) => id.toString() === userId
        );

      if (!isConnected) {
        return callback?.({
          success: false,
          message: "You can message only accepted connections"
        });
      }

      const message = await Message.create({
        sender: userId,
        receiver: receiverId,
        text
      });

      const populatedMessage = await Message.findById(
        message._id
      )
        .populate("sender", "name")
        .populate("receiver", "name");

      const messageData = populatedMessage.toObject();

      // Deliver to receiver's active devices
      const receiverSockets = onlineUsers.get(receiverId);

      if (receiverSockets) {
        receiverSockets.forEach((socketId) => {
          io.to(socketId).emit(
            "new_message",
            messageData
          );
        });
      }

      callback?.({
        success: true,
        message: messageData
      });

    } catch (error) {
      console.error("Message error:", error);

      callback?.({
        success: false,
        message: "Message could not be sent"
      });
    }
  });

  socket.on("disconnect", () => {
    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      if (userSockets.size === 0) {
        onlineUsers.delete(userId);
        io.emit("user_offline", userId);
      }
    }

    console.log("User disconnected:", userId);
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Socket.IO is ready!");
  });
});

