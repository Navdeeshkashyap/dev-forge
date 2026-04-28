const Comment = require('../models/Comment');
const Ticket  = require('../models/Ticket');

const addComment = async (req, res, next) => {
  try {
    const { body, isDispute } = req.body;
    const { ticketId } = req.params;

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      const err = new Error('Ticket not found'); err.statusCode = 404; return next(err);
    }

    await Comment.create({ ticket: ticketId, author: req.user._id, body, isDispute: isDispute === 'on' });

    if (isDispute === 'on' && ticket.status === 'resolved') {
      await Ticket.findByIdAndUpdate(ticketId, { status: 'disputed' });
    }

    req.app.get('io').to(`ticket:${ticketId}`).emit('comment:new', { ticketId });

    req.flash('success', 'Comment added');
    res.redirect(`/tickets/${ticketId}`);
  } catch (err) { next(err); }
};

module.exports = { addComment };
