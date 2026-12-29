import mongoose from "mongoose";

const collegeInfoSchema = new mongoose.Schema({
  singletonKey: { type: String, unique: true, required: true },
  name: { type: String, required: true, trim: true },
  tagline: { type: String, trim: true },
  about: { type: String, trim: true },
  establishedYear: { type: String, trim: true },
  accreditation: { type: String, trim: true },
  email: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  website: { type: String, trim: true },
  officeHours: { type: String, trim: true },
  admissionWindow: { type: String, trim: true }
}, { timestamps: true });

export default mongoose.model("CollegeInfo", collegeInfoSchema);
