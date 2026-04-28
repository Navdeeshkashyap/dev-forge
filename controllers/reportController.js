const Ticket   = require('../models/Ticket');
const Incident = require('../models/Incident');
const User     = require('../models/User');
const Petition = require('../models/Petition');
const AuditLog = require('../models/AuditLog');
const { CATEGORIES } = require('../utils/constants');

const index = async (req, res, next) => {
  try {
    const [
      totalTickets, openTickets, resolvedTickets, slaBreaches,
      byCategory, byAuthority, recentAudit, totalIncidents, totalPetitions
    ] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      Ticket.countDocuments({ status: 'resolved' }),
      Ticket.countDocuments({ slaBreached: true }),
      Ticket.aggregate([
        { $group: { _id: '$category', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status','resolved'] },1,0] } } } },
        { $sort: { total: -1 } },
      ]),
      Ticket.aggregate([
        { $match: { assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status','resolved'] },1,0] } }, avgVotes: { $avg: '$upvoteCount' } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'auth' } },
        { $unwind: '$auth' },
        { $project: { name: '$auth.name', total: 1, resolved: 1, avgVotes: { $round: ['$avgVotes', 1] }, rate: { $round: [{ $multiply: [{ $cond: [{ $eq: ['$total',0] }, 0, { $divide: ['$resolved','$total'] }] }, 100] }, 0] } } },
        { $sort: { rate: -1 } },
      ]),
      AuditLog.find().sort({ createdAt: -1 }).limit(20),
      Incident.countDocuments(),
      Petition.countDocuments(),
    ]);

    res.render('reports/index', {
      title: 'Reports',
      totalTickets, openTickets, resolvedTickets, slaBreaches,
      byCategory, byAuthority, recentAudit,
      totalIncidents, totalPetitions,
      CATEGORIES,
    });
  } catch (err) { next(err); }
};

const exportCsv = async (req, res, next) => {
  try {
    const tickets = await Ticket.find()
      .populate('createdBy','name email collegeId')
      .populate('assignedTo','name')
      .sort({ createdAt: -1 });

    const header = 'ID,Title,Category,Status,Priority,Ward,Assigned To,Upvotes,SLA Breached,Filed By,Filed At,Resolved At\n';
    const rows = tickets.map(t =>
      [t._id, `"${t.title.replace(/"/g,'""')}"`, t.category, t.status, t.priorityLevel || 'medium',
       t.wardName || '', t.assignedTo?.name || '', t.upvoteCount, t.slaBreached,
       t.createdBy?.name || '', new Date(t.createdAt).toISOString().slice(0,10),
       t.resolvedAt ? new Date(t.resolvedAt).toISOString().slice(0,10) : ''
      ].join(',')
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="resolve-complaints-report.csv"');
    res.send(header + rows);
  } catch (err) { next(err); }
};

module.exports = { index, exportCsv };
