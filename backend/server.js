import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import studentRoutes from "./routes/students.js";
import courseRoutes from "./routes/courses.js";
import adminRoutes from "./routes/admin.js";
import noticeRoutes from "./routes/notices.js";
import collegeRoutes from "./routes/college.js";

dotenv.config();

if (!process.env.MONGO_URI) {
  console.error("Missing MONGO_URI in environment (.env)");
  process.exit(1);
}
if (!process.env.PORT) {
  console.error("Missing PORT in environment (.env)");
  process.exit(1);
}
if (!process.env.CLIENT_URL) {
  console.error("Missing CLIENT_URL in environment (.env)");
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_, res) => res.json({
  ok: mongoose.connection.readyState === 1,
  database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
}));
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api", collegeRoutes);

app.use("/api", (_, res) => res.status(404).json({ message: "API endpoint not found" }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large. Maximum size is 5MB per file." });
  }
  if (err.code === "LIMIT_UNEXPECTED_FILE" || err.name === "MulterError") {
    return res.status(400).json({ message: err.message || "File upload error." });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource ID." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message || "Validation failed." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "A record with that unique value already exists." });
  }
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const port = Number(process.env.PORT);
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log(`MongoDB connected (${mongoose.connection.name})`);
    app.listen(port, () => console.log(`API running on ${port}`));
  })
  .catch(err => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
