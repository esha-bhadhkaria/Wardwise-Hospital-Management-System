const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Notification = require("../models/Notification");

let io;
// Key by socket ID so one staff member can have multiple active browser connections.
const onlineUsers = new Map(); // socket.id -> { staffId, role }

const init = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true
    }
  });

  // Authenticate each socket handshake before allowing the client to connect.
  // Strict JWT Authentication Middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.token;
    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }

    try {
      const decoded = jwt.verify(token, "wardwise_secret");
      socket.user = decoded;
      next();
    } catch (err) {
      return next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.user;
    console.log(`Client authenticated: ${socket.id} (Staff: ${user.staffId}, Role: ${user.role})`);

    // Track this connection so online presence can be broadcast to other clients.
    // Add to online users
    if (user.staffId) {
      onlineUsers.set(socket.id, { staffId: user.staffId, role: user.role });
      
      // Notify all clients of updated online users
      broadcastOnlineUsers();
    }

    // Join specific targeted rooms
    if (user.staffId) {
      socket.join(`staff:${user.staffId}`);
      console.log(`Socket ${socket.id} joined staff:${user.staffId}`);
    }
    if (user.role) {
      socket.join(`role:${user.role}`);
      socket.join(`dashboard:${user.role}`);
      console.log(`Socket ${socket.id} joined role:${user.role} and dashboard:${user.role}`);
    }
    if (user.assignedRoom) {
      socket.join(`room:${user.assignedRoom}`);
      console.log(`Socket ${socket.id} joined room:${user.assignedRoom}`);
    }

    socket.on("disconnect", () => {
      console.log(`Client disconnected: ${socket.id}`);
      if (onlineUsers.has(socket.id)) {
        onlineUsers.delete(socket.id);
        broadcastOnlineUsers();
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

// Collapse multiple sockets for the same staff member into one presence entry.
const getOnlineUsers = () => {
  const uniqueUsers = new Map();
  for (const [_, info] of onlineUsers.entries()) {
    uniqueUsers.set(info.staffId, info.role);
  }
  return Array.from(uniqueUsers.entries()).map(([staffId, role]) => ({ staffId, role }));
};

const broadcastOnlineUsers = () => {
  const users = getOnlineUsers();
  io.emit("onlineUsersUpdated", users);
};

// Generic helper to emit events to affected rooms/groups
const emitToAffected = ({ roles = [], staffIds = [], rooms = [], event, data }) => {
  const ioInstance = getIO();
  // A Set avoids sending the same event more than once when a user matches multiple target groups.
  const targets = new Set();

  roles.forEach(r => {
    if (r) {
      targets.add(`role:${r}`);
      targets.add(`dashboard:${r}`);
    }
  });
  staffIds.forEach(s => s && targets.add(`staff:${s}`));
  rooms.forEach(rm => rm && targets.add(`room:${rm}`));

  if (targets.size > 0) {
    const targetList = Array.from(targets);
    console.log(`Emitting event '${event}' to rooms:`, targetList);
    ioInstance.to(targetList).emit(event, data);
  } else {
    console.log(`Broadcasting event '${event}' to all connected clients`);
    ioInstance.emit(event, data);
  }
};

// Notification helper: saves to DB and emits socket event
const emitNotification = async ({ userId, role, room, title, description, type, link }) => {
  try {
    const notif = await Notification.create({
      title,
      description,
      type,
      userId,
      role,
      room,
      readBy: [],
    });

    // Build the notification audience from the optional user, role, and room targets.
    const targets = new Set();
    if (userId) targets.add(`staff:${userId}`);
    if (role) {
      targets.add(`role:${role}`);
      targets.add(`dashboard:${role}`);
    }
    if (room) targets.add(`room:${room}`);

    if (targets.size > 0) {
      const targetList = Array.from(targets);
      console.log(`Emitting notification '${title}' to:`, targetList);
      getIO().to(targetList).emit("notificationCreated", notif);
    } else {
      console.log(`Broadcasting notification '${title}'`);
      getIO().emit("notificationCreated", notif);
    }

    return notif;
  } catch (error) {
    console.error("Error creating and emitting notification:", error);
  }
};

module.exports = {
  init,
  getIO,
  getOnlineUsers,
  emitToAffected,
  emitNotification,
};
