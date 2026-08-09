const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    semester: { type: String, required: true, trim: true }, // e.g. "Fall 2024"
    grade: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'F', 'IP', 'W', null],
      default: 'IP', // "in progress"
    },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A student can only enroll in the same course once per semester.
// This unique compound index also makes "find all enrollments for a
// student" and "find all enrollments for a course" lookups fast.
enrollmentSchema.index({ student: 1, course: 1, semester: 1 }, { unique: true });
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
