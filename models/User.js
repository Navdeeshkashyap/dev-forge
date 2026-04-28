const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const { CATEGORIES, ROLES } = require('../utils/constants');

// ── Schema ───────────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Name is required'],
      trim:      true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    email: {
      type:     String,
      required: [true, 'Email is required'],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },

    // College-issued roll number or staff ID (e.g. "2024CSE0214", "WARDEN01").
    collegeId: {
      type:     String,
      required: [true, 'College ID is required'],
      unique:   true,
      trim:     true,
      uppercase: true,
    },

    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      // select: false means this field is NEVER returned in query results by default.
      // To include it (e.g. during login), explicitly add .select('+password') to the query.
      select: false,
    },

    role: {
      type:    String,
      enum:    ROLES,
      default: 'student',
    },

    // Categories this authority is responsible for (e.g. ['Hostel', 'Safety']).
    // Empty array for students, moderators, and admins.
    assignedCategories: {
      type:    [String],
      enum:    CATEGORIES,
      default: [],
    },

    // Set to false to suspend a user without deleting their data.
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` fields to every document.
    timestamps: true,
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// MongoDB creates indexes for `unique: true` fields automatically.
// Explicitly index `role` because we filter by role frequently
// (e.g. finding all authority users for a given category).
userSchema.index({ role: 1 });
userSchema.index({ assignedCategories: 1 });

// ── Pre-save hook: password hashing ──────────────────────────────────────────
// Runs automatically before every .save() call.
// `this` is the document being saved.
userSchema.pre('save', async function (next) {
  // Only re-hash when the password field was actually changed.
  // Without this guard, every profile update (e.g. changing name) would
  // re-hash the already-hashed password, breaking future logins.
  if (!this.isModified('password')) return next();

  // Salt rounds = 12: higher is slower to crack (good) but slower to compute.
  // 12 is the production-safe default — takes ~300 ms per hash on a normal CPU.
  const salt    = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── toJSON transform ──────────────────────────────────────────────────────────
// Strip password whenever a User document is serialised to JSON.
// This is a safety net — `select: false` handles DB queries, this handles
// any accidental res.json(user) calls in controllers.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    return ret;
  },
});

// ── Instance method: comparePassword ─────────────────────────────────────────
// Used in the login controller to verify a submitted password against the hash.
//
// IMPORTANT: only call this on a document fetched with .select('+password'),
// otherwise `this.password` is undefined and the comparison always fails.
//
// Usage:
//   const user = await User.findOne({ email }).select('+password');
//   const ok   = await user.comparePassword(req.body.password);
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Model ─────────────────────────────────────────────────────────────────────
const User = mongoose.model('User', userSchema);
module.exports = User;
