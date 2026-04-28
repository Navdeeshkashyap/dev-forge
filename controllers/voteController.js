const Vote   = require('../models/Vote');
const Ticket = require('../models/Ticket');
const { checkEscalation }   = require('../services/escalationService');
const { notifyEscalation }  = require('../services/notificationService');

const toggleVote = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const userId = req.user._id;

    const existing = await Vote.findOne({ ticket: ticketId, user: userId });
    let ticket;

    if (existing) {
      await existing.deleteOne();
      ticket = await Ticket.findByIdAndUpdate(ticketId, { $inc: { upvoteCount: -1 } }, { new: true });
    } else {
      await Vote.create({ ticket: ticketId, user: userId });
      ticket = await Ticket.findByIdAndUpdate(ticketId, { $inc: { upvoteCount: 1 } }, { new: true });

      const prevLevel = ticket.escalationLevel;
      const newLevel  = await checkEscalation(ticketId, ticket.upvoteCount);
      if (newLevel !== prevLevel && newLevel !== 'none') {
        const populated = await Ticket.findById(ticketId).populate('createdBy', 'email name');
        notifyEscalation(populated.createdBy, ticket, newLevel);
      }
    }

    req.app.get('io').to(`ticket:${ticketId}`).emit('vote:update', {
      ticketId,
      upvoteCount: ticket.upvoteCount,
      voted: !existing,
    });

    res.json({ upvoteCount: ticket.upvoteCount, voted: !existing });
  } catch (err) { next(err); }
};

module.exports = { toggleVote };
