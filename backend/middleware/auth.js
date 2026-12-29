import crypto from "crypto";
import Session from "../models/Session.js";

export const SESSION_COOKIE = "cap_session";

export function hashToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

export function getSessionTtlMs() {
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  return Math.max(1, Number.isFinite(days) ? days : 7) * 24 * 60 * 60 * 1000;
}

export function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return null;
}

export function setSessionCookie(res, rawToken, expiresAt) {
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}

export async function protect(req, res, next) {
  try {
    const rawToken = parseCookie(req.headers.cookie, SESSION_COOKIE);
    if (!rawToken) return res.status(401).json({ message: "Login required" });

    const session = await Session.findOne({
      tokenHash: hashToken(rawToken),
      expiresAt: { $gt: new Date() }
    }).populate({ path: "user", select: "-password" });

    if (!session || !session.user) {
      clearSessionCookie(res);
      return res.status(401).json({ message: "Invalid or expired session" });
    }

    req.user = session.user;
    req.sessionId = session._id;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
}
