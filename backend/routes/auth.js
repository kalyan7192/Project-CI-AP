import crypto from "crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import Session from "../models/Session.js";
import {
  SESSION_COOKIE,
  clearSessionCookie,
  getSessionTtlMs,
  hashToken,
  parseCookie,
  protect,
  setSessionCookie
} from "../middleware/auth.js";

const router = Router();

const sanitizeUser = user => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  address: user.address || "",
  dateOfBirth: user.dateOfBirth || "",
  role: user.role
});

async function issueSession(res, userId) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + getSessionTtlMs());
  await Session.create({
    tokenHash: hashToken(rawToken),
    user: userId,
    expiresAt
  });
  setSessionCookie(res, rawToken, expiresAt);
}

router.post("/register", [
  body("name").trim().notEmpty(),
  body("email").trim().isEmail(),
  body("password").isLength({ min: 8 })
], async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Check name, email and password (8+ characters)." });
  }
  try {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already registered" });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(req.body.password, 12)
    });
    await issueSession(res, user._id);
    res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Email already registered" });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    await issueSession(res, user._id);
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", async (req, res, next) => {
  try {
    const rawToken = parseCookie(req.headers.cookie, SESSION_COOKIE);
    if (rawToken) {
      await Session.deleteOne({ tokenHash: hashToken(rawToken) });
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get("/me", protect, (req, res) => res.json({ user: sanitizeUser(req.user) }));

router.put("/profile", protect, async (req, res, next) => {
  try {
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Name cannot be empty" });
      req.user.name = name;
    }
    ["phone", "address", "dateOfBirth"].forEach(k => {
      if (req.body[k] !== undefined) req.user[k] = String(req.body[k]).trim();
    });
    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

router.put("/password", protect, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "Provide your current password and a new password (8+ characters)." });
    }
    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    // Revoke all other sessions in MongoDB while keeping the current session active
    await Session.deleteMany({ user: user._id, _id: { $ne: req.sessionId } });
    res.json({ message: "Password updated and other sessions signed out." });
  } catch (err) {
    next(err);
  }
});

export default router;
