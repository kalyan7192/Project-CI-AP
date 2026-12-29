import { Router } from "express";
import Course from "../models/Course.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_, res, next) => {
  try {
    res.json(await Course.find().sort("name"));
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const code = String(req.body.code || "").trim();
    const description = String(req.body.description || "").trim();
    const eligibility = String(req.body.eligibility || "").trim();
    const rawMinPct = req.body.minimumPercentage;
    const rawTotalSeats = req.body.totalSeats;

    if (!name || !code || !eligibility) {
      return res.status(400).json({ message: "Course name, code, and eligibility are required" });
    }
    if (rawMinPct === undefined || rawMinPct === null || String(rawMinPct).trim() === "") {
      return res.status(400).json({ message: "Minimum percentage is required" });
    }
    const minimumPercentage = Number(rawMinPct);
    if (!Number.isFinite(minimumPercentage) || minimumPercentage < 0 || minimumPercentage > 100) {
      return res.status(400).json({ message: "Minimum percentage must be between 0 and 100" });
    }
    if (rawTotalSeats === undefined || rawTotalSeats === null || String(rawTotalSeats).trim() === "") {
      return res.status(400).json({ message: "Total seats is required" });
    }
    const totalSeats = Number(rawTotalSeats);
    if (!Number.isInteger(totalSeats) || totalSeats < 0) {
      return res.status(400).json({ message: "Total seats must be a non-negative whole number" });
    }

    const course = await Course.create({
      name,
      code,
      description,
      eligibility,
      minimumPercentage,
      totalSeats,
      availableSeats: totalSeats
    });
    res.status(201).json(course);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Course code already exists" });
    if (err.name === "ValidationError") return res.status(400).json({ message: "Invalid course data" });
    next(err);
  }
});

router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Course name cannot be empty" });
      course.name = name;
    }
    if (req.body.code !== undefined) {
      const code = String(req.body.code).trim();
      if (!code) return res.status(400).json({ message: "Course code cannot be empty" });
      course.code = code;
    }
    if (req.body.description !== undefined) course.description = String(req.body.description).trim();
    if (req.body.eligibility !== undefined) {
      const eligibility = String(req.body.eligibility).trim();
      if (!eligibility) return res.status(400).json({ message: "Eligibility cannot be empty" });
      course.eligibility = eligibility;
    }

    if (req.body.minimumPercentage !== undefined) {
      const minPct = Number(req.body.minimumPercentage);
      if (!Number.isFinite(minPct) || minPct < 0 || minPct > 100) {
        return res.status(400).json({ message: "Minimum percentage must be between 0 and 100" });
      }
      course.minimumPercentage = minPct;
    }

    if (req.body.totalSeats !== undefined) {
      const newTotal = Number(req.body.totalSeats);
      if (!Number.isInteger(newTotal) || newTotal < 0) {
        return res.status(400).json({ message: "Total seats must be a non-negative whole number" });
      }
      const allocatedSeats = Math.max(0, Number(course.totalSeats) - Number(course.availableSeats));
      if (newTotal < allocatedSeats) {
        return res.status(400).json({
          message: `Total seats cannot be less than already allocated seats (${allocatedSeats}).`
        });
      }
      course.totalSeats = newTotal;
      course.availableSeats = newTotal - allocatedSeats;
    }

    await course.save();
    res.json(course);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Course code already exists" });
    next(err);
  }
});

router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Course not found" });
    res.json({ message: "Course deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
