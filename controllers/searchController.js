const Ticket   = require('../models/Ticket');
const Petition = require('../models/Petition');

const search = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.render('search', { title: 'Search', q: '', tickets: [], petitions: [] });

    const regex = new RegExp(q, 'i');
    const [tickets, petitions] = await Promise.all([
      Ticket.find({ $or: [{ title: regex }, { description: regex }] })
        .select('title category status upvoteCount createdAt')
        .sort({ upvoteCount: -1 }).limit(20),
      Petition.find({ $or: [{ title: regex }, { description: regex }] })
        .select('title category status signatureCount')
        .limit(10),
    ]);

    res.render('search', { title: 'Search', q, tickets, petitions });
  } catch (err) { next(err); }
};

module.exports = { search };
