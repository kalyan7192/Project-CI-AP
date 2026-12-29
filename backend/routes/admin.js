import { Router } from "express";
import Application from "../models/Application.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Inquiry from "../models/Inquiry.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
router.use(protect, adminOnly);

// Mitigate CSV formula injection (Excel/Sheets)
function csvCell(value) {
  let str = String(value ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
}

router.get("/stats", async (_, res, next) => {
  try {
    const [students, total, pending, approved, rejected, courses, openInquiries] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Application.countDocuments(),
      Application.countDocuments({ status: "Pending" }),
      Application.countDocuments({ status: "Approved" }),
      Application.countDocuments({ status: "Rejected" }),
      Course.countDocuments(),
      Inquiry.countDocuments({ status: "Open" })
    ]);
    res.json({ students, total, pending, approved, rejected, courses, openInquiries });
  } catch (err) {
    next(err);
  }
});

router.get("/applications", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (status) filter.status = status;
    let rows = await Application.find(filter)
      .populate("user", "name email")
      .populate("course", "name code")
      .sort("-createdAt");
    if (q) {
      rows = rows.filter(a =>
        [a.fullName, a.applicationNo, a.user?.email, a.course?.name, a.course?.code]
          .some(v => String(v || "").toLowerCase().includes(q))
      );
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/applications/export", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (status) filter.status = status;
    let rows = await Application.find(filter)
      .populate("user", "name email")
      .populate("course", "name code")
      .sort("-createdAt");
    if (q) {
      rows = rows.filter(a =>
        [a.fullName, a.applicationNo, a.user?.email, a.course?.name, a.course?.code]
          .some(v => String(v || "").toLowerCase().includes(q))
      );
    }

    const header = [
      "Application No", "Full Name", "Account Email", "Course", "Course Code",
      "Qualification", "Percentage", "Eligibility", "Status", "Documents", "Admin Note", "Submitted Date"
    ].map(csvCell).join(",");

    const lines = rows.map(a => [
      a.applicationNo,
      a.fullName,
      a.user?.email || "",
      a.course?.name || "",
      a.course?.code || "",
      a.qualification || "",
      a.percentage,
      a.eligibility ? "Eligible" : "Below cutoff",
      a.status,
      a.documents?.length || 0,
      a.adminNote || "",
      new Date(a.createdAt).toISOString().slice(0, 10)
    ].map(csvCell).join(","));

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send([header, ...lines].join("\n"));
  } catch (err) {
    next(err);
  }
});

router.patch("/applications/:id", async (req, res, next) => {
  let seatDelta = 0;
  let courseId = null;
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: "Application not found" });

    const nextStatus = req.body.status !== undefined ? req.body.status : app.status;
    if (!["Pending", "Under Review", "Approved", "Rejected"].includes(nextStatus)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    if (nextStatus === "Approved" && !app.eligibility) {
      return res.status(400).json({ message: "Applicant does not meet the configured eligibility rule" });
    }

    courseId = app.course;
    if (nextStatus === "Approved" && app.status !== "Approved") {
      const updatedCourse = await Course.findOneAndUpdate(
        { _id: courseId, availableSeats: { $gt: 0 } },
        { $inc: { availableSeats: -1 } },
        { new: true }
      );
      if (!updatedCourse) return res.status(409).json({ message: "No seats available" });
      seatDelta = -1;
    } else if (app.status === "Approved" && nextStatus !== "Approved") {
      const course = await Course.findById(courseId);
      if (course) {
        await Course.findOneAndUpdate(
          { _id: courseId, availableSeats: { $lt: course.totalSeats } },
          { $inc: { availableSeats: 1 } }
        );
        seatDelta = 1;
      }
    }

    app.status = nextStatus;
    if (req.body.adminNote !== undefined) {
      app.adminNote = String(req.body.adminNote).trim();
    }
    await app.save();
    res.json(app);
  } catch (err) {
    if (seatDelta !== 0 && courseId) {
      await Course.findByIdAndUpdate(courseId, { $inc: { availableSeats: -seatDelta } }).catch(() => {});
    }
    next(err);
  }
});

router.patch("/applications/:id/documents/:docId", async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: "Application not found" });
    const doc = app.documents.id(req.params.docId);
    if (!doc) return res.status(404).json({ message: "Document not found" });
    doc.verified = Boolean(req.body.verified);
    if (req.body.note !== undefined) doc.note = String(req.body.note).trim();
    await app.save();
    res.json(app);
  } catch (err) {
    next(err);
  }
});

/* ---- Registered Users Directory ---- */
router.get("/users", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().toLowerCase();
    const [users, counts] = await Promise.all([
      User.find().select("-password").sort("-createdAt"),
      Application.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }])
    ]);
    const countMap = new Map(counts.map(c => [String(c._id), c.count]));
    let rows = users.map(u => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone || "",
      role: u.role,
      createdAt: u.createdAt,
      applicationsCount: countMap.get(String(u._id)) || 0
    }));
    if (q) {
      rows = rows.filter(u =>
        [u.name, u.email, u.role].some(v => String(v || "").toLowerCase().includes(q))
      );
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.patch("/users/:id/role", async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot change your own role." });
    }
    const role = req.body.role;
    if (!["student", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { $set: { role } }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

/* ---- Inquiries Management ---- */
router.get("/inquiries", async (req, res, next) => {
  try {
    const status = String(req.query.status || "").trim();
    const filter = status ? { status } : {};
    res.json(await Inquiry.find(filter).sort("-createdAt"));
  } catch (err) {
    next(err);
  }
});

router.patch("/inquiries/:id", async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) return res.status(404).json({ message: "Inquiry not found." });
    if (req.body.status !== undefined) {
      if (!["Open", "Answered", "Closed"].includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid inquiry status." });
      }
      inquiry.status = req.body.status;
    }
    if (req.body.reply !== undefined) {
      inquiry.reply = String(req.body.reply).trim();
      if (inquiry.reply) {
        inquiry.repliedAt = new Date();
        inquiry.repliedBy = req.user._id;
        if (req.body.status === undefined) inquiry.status = "Answered";
      }
    }
    await inquiry.save();
    res.json(inquiry);
  } catch (err) {
    next(err);
  }
});

router.delete("/inquiries/:id", async (req, res, next) => {
  try {
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Inquiry not found." });
    res.json({ message: "Inquiry deleted." });
  } catch (err) {
    next(err);
  }
});

export default router;
