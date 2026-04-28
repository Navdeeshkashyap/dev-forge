const mongoose = require('mongoose');

const footageRequestSchema = new mongoose.Schema(
  {
    zone:        { type: String, required: true },
    timeRange:   { type: String, required: true },
    description: String,
    status: {
      type:    String,
      enum:    ['pending', 'under_review', 'available', 'not_available'],
      default: 'pending',
    },
    requestedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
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
    incidentType: {
      type:     String,
      enum:     ['theft', 'safety', 'harassment', 'vandalism', 'other'],
      required: true,
    },
    location:   { type: String, required: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type:    String,
      enum:    ['reported', 'investigating', 'resolved', 'closed'],
      default: 'reported',
    },
    // Embedded — footage requests are always read with their incident
    footageRequests:  [footageRequestSchema],
    linkedIncidents:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'Incident' }],
    firDraft:         String,
    attachments:      [String],

    wardName:       String,
    dispatchStatus: { type: String, enum: ['pending','dispatched','on_scene','resolved'], default: 'pending' },
    officerDispatched: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    witnesses:      [{ name: String, contact: String, statement: String }],
    priorityLevel:  { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
    resolvedAt:     Date,
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1 });
incidentSchema.index({ reportedBy: 1 });
incidentSchema.index({ incidentType: 1 });

module.exports = mongoose.model('Incident', incidentSchema);
