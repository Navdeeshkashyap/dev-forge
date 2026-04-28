const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  },
  { timestamps: true }
);

// Compound unique index: DB-enforced — one vote per user per ticket.
voteSchema.index({ ticket: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
