const Ticket = require('../models/Ticket');
const { CATEGORIES } = require('../utils/constants');

const transparency = async (req, res, next) => {
  try {
    const [byCategory, resolutionStats, slaBreaches, totalResolved, totalOpen, escalationDist, trendData, hotTickets, weeklyTrend, slaBreachedCount] = await Promise.all([
      Ticket.aggregate([
        { $group: { _id: { category: '$category', status: '$status' }, count: { $sum: 1 } } },
        { $sort: { '_id.category': 1 } },
      ]),
      Ticket.aggregate([
        { $match: { status: 'resolved', assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', avgResolutionMs: { $avg: { $subtract: ['$updatedAt', '$createdAt'] } }, count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'authority' } },
        { $unwind: '$authority' },
        { $project: { name: '$authority.name', categories: '$authority.assignedCategories', avgHours: { $divide: ['$avgResolutionMs', 3600000] }, resolvedCount: '$count' } },
        { $sort: { avgHours: 1 } },
      ]),
      Ticket.countDocuments({ slaBreached: true }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ status: 'open' }),
      // Escalation distribution
      Ticket.aggregate([{ $group: { _id: '$escalationLevel', count: { $sum: 1 } } }]),
      // Tickets created per day for last 14 days
      Ticket.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Top 5 most upvoted open/in_progress tickets
      Ticket.find({ status: { $in: ['open','in_progress'] } })
        .sort({ upvoteCount: -1 })
        .limit(5)
        .select('title category upvoteCount status escalationLevel wardName priorityLevel'),
      // Tickets filed per day — last 7 days
      Ticket.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Count of active SLA-breached tickets
      Ticket.countDocuments({ status: { $in: ['open','in_progress'] }, slaBreached: true }),
    ]);

    res.render('dashboard/transparency', {
      title: 'Transparency Dashboard',
      byCategory, resolutionStats, slaBreaches, totalResolved, totalOpen, CATEGORIES,
      escalationDist:  JSON.stringify(escalationDist),
      trendData:       JSON.stringify(trendData),
      byCategory_json: JSON.stringify(byCategory),
      hotTickets,
      weeklyTrend,
      slaBreachedCount,
    });
  } catch (err) { next(err); }
};

module.exports = { transparency };
