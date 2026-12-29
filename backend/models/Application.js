import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  applicationNo: { type: String, unique: true },
  fullName: { type: String, required: true, trim: true },
  dateOfBirth: String,
  phone: String,
  address: String,
  qualification: String,
  percentage: { type: Number, required: true, min: 0, max: 100 },
  eligibility: { type: Boolean, required: true },
  status: { type: String, enum: ["Pending", "Under Review", "Approved", "Rejected"], default: "Pending" },
  adminNote: String,
  documents: [{
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    gridFsId: { type: mongoose.Schema.Types.ObjectId, required: true },
    verified: { type: Boolean, default: false },
    note: String
  }]
}, { timestamps: true });

schema.pre("save", function (next) {
  if (!this.applicationNo) this.applicationNo = `CAP-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
  next();
});

export default mongoose.model("Application", schema);
