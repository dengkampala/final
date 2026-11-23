const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      enum: ['First', 'Second', 'Summer'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Withdrawn', 'Completed'],
      default: 'Approved',
    },
    grade: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'E', 'F', null],
      default: null,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    enrolledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Prevent duplicate enrollment: same student + course + academicYear + semester
enrollmentSchema.index(
  { student: 1, course: 1, academicYear: 1, semester: 1 },
  { unique: true }
);
enrollmentSchema.index({ student: 1 });
enrollmentSchema.index({ course: 1 });
enrollmentSchema.index({ status: 1 });
enrollmentSchema.index({ academicYear: 1, semester: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
