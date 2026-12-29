import { Router } from "express";
import Notice from "../models/Notice.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_, res, next) => {
  try {
    res.json(await Notice.find({ published: true }).sort("-createdAt"));
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const title = String(req.body.title || "").trim();
    const body = String(req.body.body || "").trim();
    if (!title || !body) {
      return res.status(400).json({ message: "Title and announcement body are required." });
    }
    const notice = await Notice.create({ title, body, createdBy: req.user._id });
    res.status(201).json(notice);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Notice not found" });
    res.json({ message: "Notice deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
