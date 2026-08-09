const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true, // also creates an index, used for fast lookups by ID
      trim: true,
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    dateOfBirth: { type: Date },
    year: {
      type: Number,
      min: 1,
      max: 6,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'graduated'],
      default: 'active',
    },
  },
  { timestamps: true }
);

// Compound index to speed up the common "search by name" query used on the
// student directory page, and a single-field index on status for filtering.
studentSchema.index({ lastName: 1, firstName: 1 });
studentSchema.index({ status: 1 });

module.exports = mongoose.model('Student', studentSchema);
