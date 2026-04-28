const Ticket  = require('../models/Ticket');
const Vote    = require('../models/Vote');
const Comment = require('../models/Comment');
const { getAuthorityForCategory } = require('../services/routingService');
const { getDeadline, isBreached, timeRemaining } = require('../services/slaService');
const { notifyNewTicket } = require('../services/notificationService');
const { CATEGORIES, TICKET_STATUS } = require('../utils/constants');

const index = async (req, res, next) => {
  try {
    const { category, status, sort } = req.query;
    const filter = {};
    if (category && CATEGORIES.includes(category)) filter.category = category;
    if (status   && TICKET_STATUS.includes(status)) filter.status   = status;
    const sortOpt = sort === 'votes' ? { upvoteCount: -1 } : { createdAt: -1 };

    const tickets = await Ticket.find(filter)
      .sort(sortOpt)
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .limit(50);

    res.render('tickets/index', {
      title: 'Complaints',
      tickets,
      CATEGORIES,
      TICKET_STATUS,
      query: req.query,
    });
  } catch (err) { next(err); }
};

const showCreate = (req, res) =>
  res.render('tickets/create', { title: 'New Complaint', CATEGORIES });

const create = async (req, res, next) => {
  try {
    const { title, description, category, isAnonymous } = req.body;
    const attachments = req.files ? req.files.map((f) => '/uploads/' + f.filename) : [];
    const authority   = await getAuthorityForCategory(category);
    const slaDeadline = getDeadline(category);

    const ticket = await Ticket.create({
      title, description, category,
      isAnonymous: isAnonymous === 'on',
      createdBy:   req.user._id,
      assignedTo:  authority?._id,
      slaDeadline,
      attachments,
    });

    if (authority) notifyNewTicket(authority, ticket);

    req.app.get('io').emit('ticket:new', { ticketId: ticket._id, category });

    req.flash('success', 'Complaint filed successfully');
    res.redirect(`/tickets/${ticket._id}`);
  } catch (err) { next(err); }
};

const detail = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name collegeId')
      .populate('assignedTo', 'name email');
    if (!ticket) {
      const err = new Error('Ticket not found'); err.statusCode = 404; return next(err);
    }

    const comments = await Comment.find({ ticket: ticket._id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 });

    let hasVoted = false;
    if (req.user) {
      hasVoted = !!(await Vote.findOne({ ticket: ticket._id, user: req.user._id }));
    }

    res.render('tickets/detail', {
      title: ticket.title,
      ticket, comments, hasVoted,
      slaBreached:  isBreached(ticket.slaDeadline),
      slaRemaining: ticket.slaDeadline ? timeRemaining(ticket.slaDeadline) : null,
    });
  } catch (err) { next(err); }
};

const myActivity = async (req, res, next) => {
  try {
    const [myTickets, myVotes] = await Promise.all([
      Ticket.find({ createdBy: req.user._id })
        .sort({ updatedAt: -1 })
        .limit(20)
        .populate('assignedTo', 'name'),
      Vote.find({ user: req.user._id })
        .populate({ path: 'ticket', populate: { path: 'assignedTo', select: 'name' } })
        .sort({ createdAt: -1 })
        .limit(10),
    ]);
    res.render('my/index', { title: 'My Activity', myTickets, myVotes });
  } catch (err) { next(err); }
};

const addInternalNote = async (req, res, next) => {
  try {
    const { body } = req.body;
    if (!body) { req.flash('error', 'Note body is required'); return res.redirect(`/tickets/${req.params.id}`); }
    await Ticket.findByIdAndUpdate(req.params.id, {
      $push: { internalNotes: { author: req.user._id, body } }
    });
    req.flash('success', 'Internal note added');
    res.redirect(`/tickets/${req.params.id}#internal-notes`);
  } catch (err) { next(err); }
};

const deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    
    if (ticket.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this complaint' });
    }

    await Ticket.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ ticket: ticket._id });
    await Vote.deleteMany({ ticket: ticket._id });

    req.flash('success', 'Complaint deleted successfully');
    res.status(200).json({ message: 'Complaint deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { index, showCreate, create, detail, myActivity, addInternalNote, deleteTicket };
