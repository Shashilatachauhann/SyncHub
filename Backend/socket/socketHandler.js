const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/User");
const Room = require("../models/Room");
const Message = require("../models/Message");
const allowClientOrigin = require("../config/allowClientOrigin");
const roomCodeStore = require("../services/roomCodeStore");
const { LIMITS, isSupportedLanguage } = require("../config/languages");

const HISTORY_LIMIT = 100;

const normalizeRoomId = (value) =>
  typeof value === "string" ? value.trim().toUpperCase() : "";

const serializeMessage = (doc) => ({
  _id: doc._id,
  sender: doc.sender.toString(),
  senderName: doc.senderName,
  message: doc.deleted ? "" : doc.message,
  deleted: !!doc.deleted,
  createdAt: doc.createdAt,
});

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: allowClientOrigin,
      methods: ["GET", "POST"],
    },
  });

  // ---------- helpers ----------

  const getRoomCollaborators = async (roomId) => {
    const sockets = await io.in(roomId).fetchSockets();
    const uniqueUsers = new Map();

    sockets.forEach((connectedSocket) => {
      const user = connectedSocket.data.user;

      if (user && !uniqueUsers.has(user.id)) {
        uniqueUsers.set(user.id, {
          id: user.id,
          name: user.name,
          avatar: user.avatar || "",
          isOnline: true,
        });
      }
    });

    return Array.from(uniqueUsers.values());
  };

  const broadcastCollaborators = async (roomId) => {
    try {
      const collaborators = await getRoomCollaborators(roomId);

      io.to(roomId).emit("collaborators-update", {
        collaborators,
        count: collaborators.length,
      });
    } catch (error) {
      console.error("Collaborators update error:", error.message);
    }
  };

  // The socket must currently be inside the room (the source of truth is
  // socket.rooms, so kicked / removed users are blocked automatically)
  const getJoinedRoomId = (socket, roomId) => {
    const normalized = normalizeRoomId(roomId);
    return normalized && socket.rooms.has(normalized) ? normalized : null;
  };

  // ---------- used by REST controllers ----------

  // Room deleted: tell everyone inside, then remove them from the socket room
  io.roomDeleted = async (roomId) => {
    roomCodeStore.discard(roomId);
    io.to(roomId).emit("room-deleted", { roomId });
    io.in(roomId).socketsLeave(roomId);
  };

  // A member left (or was removed): close all of that user's sockets in the room
  io.kickUser = async (roomId, userId, reason = "left") => {
    const sockets = await io.in(roomId).fetchSockets();

    sockets.forEach((remote) => {
      if (remote.data.user?.id === userId) {
        remote.emit("room-kicked", { roomId, reason });
        remote.leave(roomId);
      }
    });

    await broadcastCollaborators(roomId);
  };

  // ---------- authentication ----------

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      socket.data.user = {
        id: user._id.toString(),
        name: user.name,
        avatar: user.avatar || "",
      };

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const me = socket.data.user;

    // JOIN ROOM
    socket.on("join-room", async (roomId) => {
      try {
        const normalizedRoomId = normalizeRoomId(roomId);
        if (!normalizedRoomId) return;

        const room = await Room.findOne({
          roomId: normalizedRoomId,
          collaborators: socket.user._id,
        });

        if (!room) {
          socket.emit("room-error", {
            message: "Room not found or access denied",
          });
          return;
        }

        const alreadyJoined = socket.rooms.has(normalizedRoomId);
        socket.join(normalizedRoomId);

        // Newest code may not be in the DB yet (debounced writes)
        const code = roomCodeStore.getCode(normalizedRoomId) ?? room.code;

        socket.emit("room-joined", {
          roomId: normalizedRoomId,
          name: room.name,
          ownerId: room.owner.toString(),
          code,
          language: room.language,
        });

        // Last 100 messages, oldest first
        const history = await Message.find({ room: room._id })
          .sort({ createdAt: -1 })
          .limit(HISTORY_LIMIT);

        socket.emit("chat-history", history.reverse().map(serializeMessage));

        if (!alreadyJoined) {
          socket.to(normalizedRoomId).emit("user-joined", {
            user: { id: me.id, name: me.name },
          });
        }

        await broadcastCollaborators(normalizedRoomId);
      } catch (error) {
        console.error("Join room error:", error.message);
      }
    });

    // CODE SYNC (kept in memory, written to the DB at most once per second)
    socket.on("code-change", ({ roomId, code } = {}) => {
      const joined = getJoinedRoomId(socket, roomId);
      if (!joined) return;
      if (typeof code !== "string" || code.length > LIMITS.code) return;

      roomCodeStore.setCode(joined, code);
      socket.to(joined).emit("code-update", { code });
    });

    // LANGUAGE SYNC (rare, saved right away)
    socket.on("language-change", async ({ roomId, language } = {}) => {
      try {
        const joined = getJoinedRoomId(socket, roomId);
        if (!joined || !isSupportedLanguage(language)) return;

        await Room.updateOne({ roomId: joined }, { $set: { language } });

        socket.to(joined).emit("language-update", {
          language,
          user: { id: me.id, name: me.name },
        });
      } catch (error) {
        console.error("Language change error:", error.message);
      }
    });

    // TYPING INDICATORS (editor + chat)
    const relay = (eventName) => {
      socket.on(eventName, ({ roomId } = {}) => {
        const joined = getJoinedRoomId(socket, roomId);
        if (!joined) return;

        socket.to(joined).emit(eventName, {
          user: { id: me.id, name: me.name },
        });
      });
    };

    [
      "user-typing",
      "user-stop-typing",
      "chat-user-typing",
      "chat-user-stop-typing",
    ].forEach(relay);

    // SEND CHAT MESSAGE
    socket.on("send-message", async ({ roomId, message } = {}) => {
      try {
        const joined = getJoinedRoomId(socket, roomId);
        if (!joined || typeof message !== "string") return;

        const text = message.trim();
        if (!text || text.length > LIMITS.chatMessage) return;

        const room = await Room.findOne({
          roomId: joined,
          collaborators: socket.user._id,
        }).select("_id");

        if (!room) return;

        // Own collection + single insert (no growing array on the Room doc)
        const saved = await Message.create({
          room: room._id,
          sender: socket.user._id,
          senderName: me.name,
          message: text,
        });

        io.to(joined).emit("chat-message", serializeMessage(saved));
      } catch (error) {
        console.error("Chat message error:", error.message);
      }
    });

    // DELETE CHAT MESSAGE (sender: own message, room owner: any message)
    socket.on("delete-message", async ({ roomId, messageId } = {}) => {
      try {
        const joined = getJoinedRoomId(socket, roomId);
        if (!joined || !mongoose.isValidObjectId(messageId)) return;

        const room = await Room.findOne({ roomId: joined }).select("owner");
        if (!room) return;

        const message = await Message.findOne({
          _id: messageId,
          room: room._id,
        });
        if (!message || message.deleted) return;

        const isSender = message.sender.toString() === me.id;
        const isOwner = room.owner.toString() === me.id;
        if (!isSender && !isOwner) return;

        message.deleted = true;
        message.message = "";
        await message.save();

        io.to(joined).emit("message-deleted", {
          _id: message._id,
          deletedBy: me.id,
        });
      } catch (error) {
        console.error("Delete message error:", error.message);
      }
    });

    // DISCONNECT: `socket.rooms` is already empty in "disconnect",
    // so remember the rooms while we still can.
    socket.on("disconnecting", () => {
      socket.data.leavingRooms = [...socket.rooms].filter(
        (id) => id !== socket.id
      );
    });

    socket.on("disconnect", async () => {
      for (const roomId of socket.data.leavingRooms || []) {
        for (const eventName of ["user-stop-typing", "chat-user-stop-typing"]) {
          socket.to(roomId).emit(eventName, {
            user: { id: me.id, name: me.name },
          });
        }

        await broadcastCollaborators(roomId);

        // Last person left: write the code and free the memory
        const remaining = await io.in(roomId).fetchSockets();
        if (remaining.length === 0) {
          await roomCodeStore.release(roomId);
        }
      }
    });
  });

  return io;
};

module.exports = initializeSocket;
