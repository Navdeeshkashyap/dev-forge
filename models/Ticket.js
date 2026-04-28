const mongoose = require('mongoose');
const { CATEGORIES, TICKET_STATUS } = require('../utils/constants');

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type:      String,
      required:  [true, 'Description is required'],
      trim:      true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type:     String,
      required: [true, 'Category is required'],
      enum:     CATEGORIES,
    },
    status: {
      type:    String,
      enum:    TICKET_STATUS,
      default: 'open',
    },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    upvoteCount:     { type: Number, default: 0, min: 0 },
    escalationLevel: {
      type:    String,
      enum:    ['none', 'trending', 'dean', 'grievance'],
      default: 'none',
    },

    slaDeadline: Date,
    slaBreached: { type: Boolean, default: false },

    resolutionNote:  String,
    resolutionProof: String, // Cloudinary URL

    attachments: [String], // Cloudinary URLs from student evidence upload
    isAnonymous: { type: Boolean, default: false },

    // Additional fields for richer civic platform
    priorityLevel:  { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
    wardName:       String,
    internalNotes:  [{
      author:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      body:      { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    }],
    aiCategory:    String,    // AI-suggested category before human confirm
    duplicateOf:   { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket' },
    resolvedAt:    Date,
  },
  { timestamps: true }
);

ticketSchema.index({ category: 1, status: 1 });
ticketSchema.index({ createdBy: 1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ upvoteCount: -1 });

module.exports = mongoose.model('Ticket', ticketSchema);
