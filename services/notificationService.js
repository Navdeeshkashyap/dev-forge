const transporter = require('../config/mailer');

const sendMail = async ({ to, subject, text }) => {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text });
  } catch (err) {
    // Email failures must not crash the app — the primary action already succeeded.
    console.error('[mail] failed to send to', to, '—', err.message);
  }
};

const notifyNewTicket = (authority, ticket) =>
  sendMail({
    to:      authority.email,
    subject: `[Resolve] New complaint assigned: ${ticket.title}`,
    text:    `A new ${ticket.category} complaint has been assigned to you.\n\nTitle: ${ticket.title}\n\nLog in to the authority portal to review it.`,
  });

const notifyResolution = (student, ticket) =>
  sendMail({
    to:      student.email,
    subject: `[Resolve] Your complaint has been resolved: ${ticket.title}`,
    text:    `Your complaint "${ticket.title}" has been marked as resolved.\n\nResolution note: ${ticket.resolutionNote}\n\nIf you disagree with this resolution, you can dispute it within 48 hours by adding a comment.`,
  });

const notifyEscalation = (student, ticket, level) =>
  sendMail({
    to:      student.email,
    subject: `[Resolve] Your complaint escalated to ${level} level`,
    text:    `Your complaint "${ticket.title}" has been escalated to ${level} level due to community upvotes. It will now be reviewed by a higher authority.`,
  });

module.exports = { notifyNewTicket, notifyResolution, notifyEscalation };
