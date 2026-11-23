const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [20, 'Code cannot exceed 20 characters'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    creditUnits: {
      type: Number,
      required: [true, 'Credit units are required'],
      min: [1, 'Credit units must be at least 1'],
      max: [6, 'Credit units cannot exceed 6'],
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
    lecturer: {
      type: String,
      trim: true,
      maxlength: [100, 'Lecturer name cannot exceed 100 characters'],
    },
    maxEnrollment: {
      type: Number,
      default: 100,
      min: [1, 'Max enrollment must be at least 1'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// code unique index already created by schema field unique:true
courseSchema.index({ department: 1 });
courseSchema.index({ academicYear: 1, semester: 1 });
courseSchema.index({ isActive: 1 });

module.exports = mongoose.model('Course', courseSchema);
