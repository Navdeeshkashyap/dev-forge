const Ticket = require('../models/Ticket');
const { ESCALATION_THRESHOLDS } = require('../utils/constants');

// Checks upvote count against thresholds and updates the ticket's escalationLevel.
// Returns the new level so the caller can decide whether to notify.
const checkEscalation = async (ticketId, upvoteCount) => {
  let escalationLevel = 'none';

  if      (upvoteCount >= ESCALATION_THRESHOLDS.GRIEVANCE) escalationLevel = 'grievance';
  else if (upvoteCount >= ESCALATION_THRESHOLDS.DEAN)      escalationLevel = 'dean';
  else if (upvoteCount >= ESCALATION_THRESHOLDS.TRENDING)  escalationLevel = 'trending';

  await Ticket.findByIdAndUpdate(ticketId, { escalationLevel });
  return escalationLevel;
};

module.exports = { checkEscalation };
