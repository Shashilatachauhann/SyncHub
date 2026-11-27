const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimiters");

const { registerUser, loginUser } = require("../controllers/authController");

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

// Logged-in user profile (same shape as login/register: `id`, not `_id`)
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatar: req.user.avatar || "",
    },
  });
});

module.exports = router;
