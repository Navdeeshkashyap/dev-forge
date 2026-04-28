const Ticket = require('../models/Ticket');
const { isBreached, timeRemaining } = require('../services/slaService');
const { notifyResolution }          = require('../services/notificationService');

const dashboard = async (req, res, next) => {
  try {
    const tickets = await Ticket.find({ assignedTo: req.user._id })
      .populate('createdBy', 'name collegeId')
      .sort({ createdAt: 1 });

    const annotated = tickets.map((t) => ({
      ...t.toObject(),
      slaBreached:  isBreached(t.slaDeadline),
      slaRemaining: t.slaDeadline ? timeRemaining(t.slaDeadline) : null,
    }));

    const stats = {
      total:      tickets.length,
      open:       tickets.filter((t) => t.status === 'open').length,
      inProgress: tickets.filter((t) => t.status === 'in_progress').length,
      resolved:   tickets.filter((t) => t.status === 'resolved').length,
      breached:   tickets.filter((t) => isBreached(t.slaDeadline)).length,
    };

    res.render('authority/dashboard', { title: 'Authority Dashboard', tickets: annotated, stats });
  } catch (err) { next(err); }
};

const resolveTicket = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;
    const resolutionProof = req.file ? '/uploads/' + req.file.filename : null;

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolutionNote, resolutionProof },
      { new: true }
    ).populate('createdBy', 'email name');

    if (!ticket) {
      const err = new Error('Ticket not found'); err.statusCode = 404; return next(err);
    }

    notifyResolution(ticket.createdBy, ticket);
    req.app.get('io').to(`ticket:${ticket._id}`).emit('ticket:statusChange', { ticketId: ticket._id, status: 'resolved' });

    req.flash('success', 'Ticket resolved successfully');
    res.redirect('/authority/dashboard');
  } catch (err) { next(err); }
};

const markInProgress = async (req, res, next) => {
  try {
    await Ticket.findByIdAndUpdate(req.params.id, { status: 'in_progress' });
    req.flash('success', 'Ticket marked as in progress');
    res.redirect('/authority/dashboard');
  } catch (err) { next(err); }
};

module.exports = { dashboard, resolveTicket, markInProgress };
