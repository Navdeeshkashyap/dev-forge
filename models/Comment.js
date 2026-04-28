const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    body: {
      type:      String,
      required:  [true, 'Comment body is required'],
      trim:      true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    // Marks a formal student dispute against a resolution.
    isDispute: { type: Boolean, default: false },
  },
  { timestamps: true }
);

commentSchema.index({ ticket: 1, createdAt: 1 });

module.exports = mongoose.model('Comment', commentSchema);
