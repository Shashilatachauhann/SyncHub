const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const buildLimiter = ({ windowMs, limit, message, keyByUser = false }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,

    keyGenerator: (req) =>
      keyByUser && req.user?._id
        ? `user:${req.user._id}`
        : ipKeyGenerator(req.ip),
    message: { success: false, message },
  });


const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many attempts. Please try again in a few minutes.",
});

const codeRunLimiter = buildLimiter({
  windowMs: 60 * 1000,
  limit: 15,
  keyByUser: true,
  message: "You are running code too fast. Please wait a moment.",
});


const roomJoinLimiter = buildLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  keyByUser: true,
  message: "Too many join attempts. Please try again later.",
});


const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  message: "Too many requests. Please slow down.",
});

module.exports = { authLimiter, codeRunLimiter, roomJoinLimiter, apiLimiter };
