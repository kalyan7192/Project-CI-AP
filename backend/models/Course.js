import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, trim: true },
  description: { type: String, trim: true },
  eligibility: { type: String, required: true, trim: true },
  minimumPercentage: { type: Number, required: true, min: 0, max: 100 },
  totalSeats: { type: Number, required: true, min: 0 },
  availableSeats: { type: Number, required: true, min: 0 }
}, { timestamps: true });

export default mongoose.model("Course", schema);
