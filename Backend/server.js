const express = require("express");
const cors = require("cors");
const http = require("http");
const dotenv = require("dotenv");
const helmet = require("helmet");

dotenv.config();

const allowClientOrigin = require("./config/allowClientOrigin");
const connectDB = require("./config/db");
const { apiLimiter } = require("./middleware/rateLimiters");
const roomCodeStore = require("./services/roomCodeStore");

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const codeRoutes = require("./routes/codeRoutes");
const projectRoutes = require("./routes/projectRoutes");

const initializeSocket = require("./socket/socketHandler");

const app = express();
const server = http.createServer(app);

if (process.env.TRUST_PROXY) {
  const value = process.env.TRUST_PROXY.trim();
  app.set("trust proxy", /^\d+$/.test(value) ? Number(value) : value);
}

const io = initializeSocket(server);
app.set("io", io); 


app.use(helmet());
app.use(cors({ origin: allowClientOrigin }));
app.use(express.json({ limit: "1mb" }));


app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/code", codeRoutes);
app.use("/api/projects", projectRoutes);


app.get("/", (req, res) => {
  res.json({ success: true, message: "Welcome to SyncHub API 🚀" });
});


app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API route not found" });
});

app.use((err, req, res, next) => {
  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ success: false, message: err.message });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body too large" });
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

const shutdown = async () => {
  try {
    await roomCodeStore.flushAll();
  } finally {
    process.exit(0);
  }
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();
