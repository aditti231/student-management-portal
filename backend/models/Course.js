const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: true,
      unique: true, // e.g. "CS101" - primary lookup key, indexed for speed
      uppercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    credits: { type: Number, required: true, min: 1, max: 6 },
    capacity: { type: Number, required: true, min: 1, default: 30 },
    instructor: { type: String, trim: true },
  },
  { timestamps: true }
);

courseSchema.index({ department: 1 });

module.exports = mongoose.model('Course', courseSchema);
