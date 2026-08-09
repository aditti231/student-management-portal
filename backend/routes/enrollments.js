const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// GET /api/enrollments -> list all enrollments (supports ?student= and ?course=)
router.get('/', async (req, res) => {
  try {
    const { student, course } = req.query;
    const filter = {};
    if (student) filter.student = student;
    if (course) filter.course = course;

    const enrollments = await Enrollment.find(filter)
      .populate('student', 'studentId firstName lastName email')
      .populate('course', 'courseCode title credits')
      .sort({ createdAt: -1 });

    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/enrollments -> enroll a student in a course
router.post('/', async (req, res) => {
  try {
    const { student, course, semester } = req.body;

    // Enforce course capacity before creating the enrollment
    const courseDoc = await Course.findById(course);
    if (!courseDoc) return res.status(404).json({ error: 'Course not found' });

    const currentCount = await Enrollment.countDocuments({ course, semester });
    if (currentCount >= courseDoc.capacity) {
      return res.status(409).json({ error: 'Course is at full capacity for this semester' });
    }

    const enrollment = await Enrollment.create({ student, course, semester });
    const populated = await enrollment.populate([
      { path: 'student', select: 'studentId firstName lastName email' },
      { path: 'course', select: 'courseCode title credits' },
    ]);

    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Student is already enrolled in this course for this semester' });
    }
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/enrollments/:id -> update an enrollment (e.g. assign a grade)
router.put('/:id', async (req, res) => {
  try {
    const enrollment = await Enrollment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate([
      { path: 'student', select: 'studentId firstName lastName email' },
      { path: 'course', select: 'courseCode title credits' },
    ]);
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });
    res.json(enrollment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/enrollments/:id -> withdraw/unenroll
router.delete('/:id', async (req, res) => {
  try {
    const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });
    res.json({ message: 'Enrollment removed', enrollment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
