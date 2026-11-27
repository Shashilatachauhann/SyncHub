
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { codeRunLimiter } = require("../middleware/rateLimiters");
const { runCode } = require("../controllers/codeController");

// protect runs first so the limiter can key by user
router.post("/run", protect, codeRunLimiter, runCode);

module.exports = router;
