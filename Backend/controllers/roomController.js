const crypto = require("crypto");

const Room = require("../models/Room");
const Message = require("../models/Message");
const Project = require("../models/Project");
const roomCodeStore = require("../services/roomCodeStore");
const {
  LIMITS,
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
} = require("../config/languages");

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });


const generateRoomId = () =>
  `SYNC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

const normalizeRoomId = (value) =>
  typeof value === "string" ? value.trim().toUpperCase() : "";


const createRoom = async (req, res) => {
  try {
    const { name, language = DEFAULT_LANGUAGE } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return fail(res, 400, "Room name is required");
    }
    if (name.trim().length > LIMITS.roomName) {
      return fail(res, 400, `Room name must be ${LIMITS.roomName} characters or less`);
    }
    if (!isSupportedLanguage(language)) {
      return fail(res, 400, "Unsupported programming language");
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const room = await Room.create({
          name: name.trim(),
          roomId: generateRoomId(),
          owner: req.user._id,
          collaborators: [req.user._id],
          language,
        });

        return res.status(201).json({
          success: true,
          message: "Room created successfully",
          room,
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }

    return fail(res, 500, "Could not generate a unique room ID. Try again.");
  } catch (error) {
    console.error("Create room error:", error);
    return fail(res, 500, "Failed to create room");
  }
};


const joinRoom = async (req, res) => {
  try {
    const roomId = normalizeRoomId(req.body?.roomId);

    if (!roomId) {
      return fail(res, 400, "Room ID is required");
    }


    const room = await Room.findOneAndUpdate(
      { roomId },
      { $addToSet: { collaborators: req.user._id } },
      { new: true }
    );

    if (!room) {
      return fail(res, 404, "Room not found");
    }

    return res.status(200).json({
      success: true,
      message: "Joined room successfully",
      room,
    });
  } catch (error) {
    console.error("Join room error:", error);
    return fail(res, 500, "Failed to join room");
  }
};


const getMyRooms = async (req, res) => {
  try {
    const userId = req.user._id;

    const rooms = await Room.find({
      $or: [{ owner: userId }, { collaborators: userId }],
    })
      .select("-code")
      .populate("owner", "name")
      .sort({ updatedAt: -1 });

    const created = [];
    const joined = [];

    for (const room of rooms) {
      const plain = room.toObject();
      const ownerId = plain.owner?._id || plain.owner;
      plain.ownerName = plain.owner?.name || "Unknown";
      plain.owner = ownerId;

      if (ownerId && ownerId.toString() === userId.toString()) {
        created.push(plain);
      } else {
        joined.push(plain);
      }
    }

    return res.status(200).json({
      success: true,
      count: created.length + joined.length,
      created,
      joined,
    });
  } catch (error) {
    console.error("Get my rooms error:", error);
    return fail(res, 500, "Failed to fetch your rooms");
  }
};


const deleteRoom = async (req, res) => {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    const room = await Room.findOne({ roomId });

    if (!room) {
      return fail(res, 404, "Room not found");
    }

    if (room.owner.toString() !== req.user._id.toString()) {
      return fail(res, 403, "Only the room owner can delete this room");
    }

    roomCodeStore.discard(roomId);
    await Room.deleteOne({ _id: room._id });
    await Message.deleteMany({ room: room._id });

    await req.app.get("io")?.roomDeleted(roomId);

    return res.status(200).json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.error("Delete room error:", error);
    return fail(res, 500, "Failed to delete room");
  }
};


const leaveRoom = async (req, res) => {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    const room = await Room.findOne({ roomId });

    if (!room) {
      return fail(res, 404, "Room not found");
    }

    if (room.owner.toString() === req.user._id.toString()) {
      return fail(res, 400, "The owner cannot leave the room. Delete it instead.");
    }

    await Room.updateOne(
      { _id: room._id },
      { $pull: { collaborators: req.user._id } }
    );


    await req.app.get("io")?.kickUser(roomId, req.user._id.toString(), "left");

    return res.status(200).json({
      success: true,
      message: "You left the room",
    });
  } catch (error) {
    console.error("Leave room error:", error);
    return fail(res, 500, "Failed to leave room");
  }
};

const saveRoomForEveryone = async (req, res) => {
  try {
    const roomId = normalizeRoomId(req.params.roomId);
    const room = await Room.findOne({
      roomId,
      collaborators: req.user._id,
    });

    if (!room) {
      return fail(res, 404, "Room not found");
    }

    const code = roomCodeStore.getCode(roomId) ?? room.code ?? "";
    const language = isSupportedLanguage(room.language)
      ? room.language
      : DEFAULT_LANGUAGE;

    const memberIds = [
      ...new Set([
        room.owner.toString(),
        ...room.collaborators.map((id) => id.toString()),
      ]),
    ];

    await Project.bulkWrite(
      memberIds.map((memberId) => ({
        updateOne: {
          filter: { owner: memberId, sourceRoom: room._id },
          update: {
            $set: { code, language },
            $setOnInsert: { name: room.name.slice(0, LIMITS.snippetName) },
          },
          upsert: true,
        },
      }))
    );

    return res.status(200).json({
      success: true,
      message: `Saved to ${memberIds.length} member${memberIds.length === 1 ? "" : "s"}' snippets`,
      count: memberIds.length,
    });
  } catch (error) {
    console.error("Save room for everyone error:", error);
    return fail(res, 500, "Failed to save snippet for everyone");
  }
};

module.exports = {
  createRoom,
  joinRoom,
  getMyRooms,
  deleteRoom,
  leaveRoom,
  saveRoomForEveryone,
};
