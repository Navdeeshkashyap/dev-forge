const { SLA_HOURS } = require('../utils/constants');

const getDeadline = (category) => {
  const hours    = SLA_HOURS[category] ?? 48;
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return deadline;
};

const isBreached = (slaDeadline) => slaDeadline && new Date() > new Date(slaDeadline);

const timeRemaining = (slaDeadline) => {
  const diffMs = new Date(slaDeadline) - new Date();
  if (diffMs <= 0) return 'SLA breached';
  const hours   = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m remaining`;
};

module.exports = { getDeadline, isBreached, timeRemaining };
