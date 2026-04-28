const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actor:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorName: String,
  actorRole: String,
  action:    { type: String, required: true }, // 'ticket.created', 'ticket.status_changed', etc.
  entity:    String,
  entityId:  String,
  detail:    String,
  meta:      mongoose.Schema.Types.Mixed,
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ entity: 1, entityId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
