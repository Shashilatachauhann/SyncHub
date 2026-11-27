const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { roomJoinLimiter } = require("../middleware/rateLimiters");

const {
  createRoom,
  joinRoom,
  getMyRooms,
  deleteRoom,
  leaveRoom,
  saveRoomForEveryone,
} = require("../controllers/roomController");

// All routes below require authentication
router.use(protect);

router.post("/", createRoom);
router.post("/join", roomJoinLimiter, joinRoom);
router.get("/my-rooms", getMyRooms);

router.post("/:roomId/leave", leaveRoom);
router.post("/:roomId/save", saveRoomForEveryone);
router.delete("/:roomId", deleteRoom);

module.exports = router;
