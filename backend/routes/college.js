import { Router } from "express";
import CollegeInfo from "../models/CollegeInfo.js";
import Faq from "../models/Faq.js";
import Inquiry from "../models/Inquiry.js";
import { SESSION_COOKIE, hashToken, parseCookie, protect, adminOnly } from "../middleware/auth.js";
import Session from "../models/Session.js";

const router = Router();
const SINGLETON_KEY = "primary";

/* ---- College Information (single DB document, no hardcoded defaults) ---- */
router.get("/college", async (_, res, next) => {
  try {
    const info = await CollegeInfo.findOne({ singletonKey: SINGLETON_KEY }).select("-singletonKey");
    res.json(info || null);
  } catch (err) {
    next(err);
  }
});

router.put("/college", protect, adminOnly, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) return res.status(400).json({ message: "Institution name is required." });

    const fields = {
      singletonKey: SINGLETON_KEY,
      name,
      tagline: String(req.body.tagline || "").trim(),
      about: String(req.body.about || "").trim(),
      establishedYear: String(req.body.establishedYear || "").trim(),
      accreditation: String(req.body.accreditation || "").trim(),
      email: String(req.body.email || "").trim(),
      phone: String(req.body.phone || "").trim(),
      address: String(req.body.address || "").trim(),
      website: String(req.body.website || "").trim(),
      officeHours: String(req.body.officeHours || "").trim(),
      admissionWindow: String(req.body.admissionWindow || "").trim()
    };

    const updated = await CollegeInfo.findOneAndUpdate(
      { singletonKey: SINGLETON_KEY },
      { $set: fields },
      { new: true, upsert: true, runValidators: true }
    ).select("-singletonKey");

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

/* ---- FAQs ---- */
router.get("/faqs", async (_, res, next) => {
  try {
    res.json(await Faq.find().sort("category createdAt"));
  } catch (err) {
    next(err);
  }
});

router.post("/faqs", protect, adminOnly, async (req, res, next) => {
  try {
    const question = String(req.body.question || "").trim();
    const answer = String(req.body.answer || "").trim();
    const category = String(req.body.category || "").trim();
    if (!question || !answer) {
      return res.status(400).json({ message: "Question and answer are required." });
    }
    res.status(201).json(await Faq.create({ question, answer, category }));
  } catch (err) {
    next(err);
  }
});

router.delete("/faqs/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const deleted = await Faq.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "FAQ not found" });
    res.json({ message: "FAQ deleted" });
  } catch (err) {
    next(err);
  }
});

/* ---- Admission Inquiries (Helpdesk) ---- */
router.post("/inquiries", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "Name, email, subject, and message are required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Optionally attach the logged-in user if a valid DB session cookie exists
    let userId;
    const rawToken = parseCookie(req.headers.cookie, SESSION_COOKIE);
    if (rawToken) {
      const session = await Session.findOne({
        tokenHash: hashToken(rawToken),
        expiresAt: { $gt: new Date() }
      }).select("user");
      if (session) userId = session.user;
    }

    const inquiry = await Inquiry.create({ user: userId, name, email, subject, message });
    res.status(201).json(inquiry);
  } catch (err) {
    next(err);
  }
});

router.get("/inquiries/mine", protect, async (req, res, next) => {
  try {
    const rows = await Inquiry.find({
      $or: [{ user: req.user._id }, { email: req.user.email }]
    }).sort("-createdAt");
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
