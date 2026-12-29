import { Router } from "express";
import multer from "multer";
import path from "path";
import mongoose from "mongoose";
import { Readable } from "stream";
import Application from "../models/Application.js";
import Course from "../models/Course.js";
import { protect } from "../middleware/auth.js";

const router = Router();

const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png"]);
const ALLOWED_EXT = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

// Store uploads in memory briefly, then stream directly into MongoDB GridFS
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      const err = new Error("Only PDF, JPG, and PNG files are allowed.");
      err.status = 400;
      return cb(err, false);
    }
    cb(null, true);
  }
});

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "documents" });
}

function uploadBufferToGridFS(bucket, file, metadata) {
  return new Promise((resolve, reject) => {
    const stream = bucket.openUploadStream(path.basename(file.originalname), {
      contentType: file.mimetype,
      metadata
    });
    stream.on("error", reject);
    stream.on("finish", () => resolve(stream.id));
    Readable.from(file.buffer).pipe(stream);
  });
}

router.post("/apply", protect, async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    if (!fullName) return res.status(400).json({ message: "Full name is required." });

    const rawPct = req.body.percentage;
    if (rawPct === undefined || rawPct === null || String(rawPct).trim() === "") {
      return res.status(400).json({ message: "Percentage is required." });
    }
    const percentage = Number(rawPct);
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      return res.status(400).json({ message: "Percentage must be between 0 and 100." });
    }

    const course = await Course.findById(req.body.course);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const eligibility = percentage >= course.minimumPercentage;
    const app = await Application.create({
      user: req.user._id,
      course: course._id,
      fullName,
      dateOfBirth: String(req.body.dateOfBirth || "").trim(),
      phone: String(req.body.phone || "").trim(),
      address: String(req.body.address || "").trim(),
      qualification: String(req.body.qualification || "").trim(),
      percentage,
      eligibility
    });
    res.status(201).json(app);
  } catch (err) {
    if (err.name === "CastError" || err.name === "ValidationError") {
      return res.status(400).json({ message: "Could not submit application. Check the fields." });
    }
    next(err);
  }
});

router.get("/mine", protect, async (req, res, next) => {
  try {
    res.json(await Application.find({ user: req.user._id }).populate("course").sort("-createdAt"));
  } catch (err) {
    next(err);
  }
});

router.post("/:id/documents", protect, upload.array("documents", 5), async (req, res, next) => {
  const uploadedIds = [];
  const bucket = getBucket();
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please select at least one PDF, JPG, or PNG file." });
    }

    for (const f of req.files) {
      const gridFsId = await uploadBufferToGridFS(bucket, f, {
        applicationId: app._id,
        userId: req.user._id
      });
      uploadedIds.push(gridFsId);
      app.documents.push({
        originalName: path.basename(f.originalname),
        mimeType: f.mimetype,
        gridFsId
      });
    }

    await app.save();
    res.json(app);
  } catch (err) {
    // Clean up any orphaned GridFS chunks if saving the application fails
    await Promise.all(uploadedIds.map(id => bucket.delete(id).catch(() => {})));
    next(err);
  }
});

router.get("/:id/documents/:docId/file", protect, async (req, res, next) => {
  try {
    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, user: req.user._id };
    const app = await Application.findOne(filter);
    if (!app) return res.status(404).json({ message: "Application not found" });

    const doc = app.documents.id(req.params.docId);
    if (!doc || !doc.gridFsId) return res.status(404).json({ message: "Document not found" });

    const bucket = getBucket();
    const safeName = (doc.originalName || "document").replace(/["\r\n]/g, "_");
    res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);

    const downloadStream = bucket.openDownloadStream(doc.gridFsId);
    downloadStream.on("error", err => {
      if (!res.headersSent) res.status(404).json({ message: "File not found in database" });
      else res.destroy(err);
    });
    downloadStream.pipe(res);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id/documents/:docId", protect, async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (!["Pending", "Under Review"].includes(app.status)) {
      return res.status(400).json({ message: "Documents cannot be removed after a final decision." });
    }
    const doc = app.documents.id(req.params.docId);
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.verified) {
      return res.status(400).json({ message: "Verified documents cannot be removed." });
    }

    const bucket = getBucket();
    if (doc.gridFsId) {
      await bucket.delete(doc.gridFsId).catch(() => {});
    }
    doc.deleteOne();
    await app.save();
    res.json(app);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!app) return res.status(404).json({ message: "Application not found" });
    if (app.status !== "Pending") {
      return res.status(400).json({ message: "Only Pending applications can be withdrawn." });
    }

    const bucket = getBucket();
    for (const doc of app.documents || []) {
      if (doc.gridFsId) await bucket.delete(doc.gridFsId).catch(() => {});
    }
    await app.deleteOne();
    res.json({ message: "Application withdrawn." });
  } catch (err) {
    next(err);
  }
});

export default router;
