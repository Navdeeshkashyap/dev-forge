// Shared constants used across models, services, and controllers.
// Define once here — import everywhere — so changing a value fixes it in one place.

const CATEGORIES = [
  'Hostel',
  'Mess',
  'WiFi',
  'Academics',
  'Transport',
  'Safety',
  'Other',
];

const ROLES = ['student', 'authority', 'moderator', 'admin'];

// Upvote counts that trigger automatic escalation (used by escalationService).
const ESCALATION_THRESHOLDS = {
  TRENDING:   10, // routed authority is notified and ticket is flagged trending
  DEAN:       25, // escalated to dean-level authority
  GRIEVANCE:  50, // escalated to grievance committee
};

// Maximum hours an authority has to resolve a ticket before SLA is breached.
// Safety is shortest because it directly affects student welfare.
const SLA_HOURS = {
  Hostel:     48,
  Mess:       24,
  WiFi:       24,
  Academics:  72,
  Transport:  48,
  Safety:     12,
  Other:      48,
};

// Ticket status lifecycle (in order of progression).
const TICKET_STATUS = [
  'open',         // just filed
  'in_progress',  // authority has acknowledged and is working on it
  'resolved',     // authority marked resolved with proof
  'disputed',     // student rejected the resolution
  'closed',       // admin closed — either confirmed resolved or escalated offline
];

module.exports = {
  CATEGORIES,
  ROLES,
  ESCALATION_THRESHOLDS,
  SLA_HOURS,
  TICKET_STATUS,
};
