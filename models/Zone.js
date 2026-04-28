const mongoose = require('mongoose');

// Embedded — blind spots are always rendered with their zone on the map
const blindSpotSchema = new mongoose.Schema(
  {
    description:    { type: String, required: true },
    svgCoordinates: String, // e.g. "120,340" used by the SVG map overlay
    reportedAt:     { type: Date, default: Date.now },
    reportedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: true }
);

const zoneSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Zone name is required'],
      trim:     true,
      unique:   true,
    },
    description:        String,
    cameraCount:        { type: Number, default: 0, min: 0 },
    coveragePercentage: { type: Number, default: 0, min: 0, max: 100 },
    incidentCount:      { type: Number, default: 0, min: 0 },
    blindSpots:         [blindSpotSchema],
    svgPath:  String,
    svgColor: { type: String, default: '#7c3aed' },
    // Percentage position on the campus map image (0–100).
    // Set by admin clicking on the map. Null = zone not yet placed.
    mapX: { type: Number, default: null },
    mapY: { type: Number, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Zone', zoneSchema);
