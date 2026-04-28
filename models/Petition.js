const mongoose = require('mongoose');
const { CATEGORIES } = require('../utils/constants');

const petitionSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type:      String,
      required:  [true, 'Description is required'],
      trim:      true,
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category:   { type: String, enum: CATEGORIES, required: true },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type:    String,
      enum:    ['active', 'closed', 'approved', 'rejected'],
      default: 'active',
    },
    signatureCount:  { type: Number, default: 0 },
    signers:         [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    targetAuthority: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    adminNote:       String,
  },
  { timestamps: true }
);

petitionSchema.index({ status: 1, signatureCount: -1 });

module.exports = mongoose.model('Petition', petitionSchema);
