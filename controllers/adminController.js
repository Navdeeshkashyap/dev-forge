const User     = require('../models/User');
const Ticket   = require('../models/Ticket');
const Petition = require('../models/Petition');
const Incident = require('../models/Incident');
const { CATEGORIES } = require('../utils/constants');

const dashboard = async (req, res, next) => {
  try {
    const [userCount, ticketCount, openTickets, authorities, recentTickets, statusDist, categoryDist] = await Promise.all([
      User.countDocuments(),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'open' }),
      User.find({ role: 'authority' }).select('name email assignedCategories isActive'),
      Ticket.find().sort({ createdAt: -1 }).limit(10)
        .populate('createdBy', 'name').populate('assignedTo', 'name'),
      // Status distribution for donut chart
      Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // Category distribution for bar chart
      Ticket.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ]);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats: { userCount, ticketCount, openTickets },
      authorities, recentTickets, CATEGORIES,
      statusDist:   JSON.stringify(statusDist),
      categoryDist: JSON.stringify(categoryDist),
    });
  } catch (err) { next(err); }
};

const toggleUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { const err = new Error('User not found'); err.statusCode = 404; return next(err); }
    user.isActive = !user.isActive;
    await user.save();
    req.flash('success', `User ${user.isActive ? 'activated' : 'deactivated'}`);
    res.redirect('/admin/dashboard');
  } catch (err) { next(err); }
};

const closeTicket = async (req, res, next) => {
  try {
    await Ticket.findByIdAndUpdate(req.params.id, { status: 'closed' });
    req.flash('success', 'Ticket closed');
    res.redirect('/admin/dashboard');
  } catch (err) { next(err); }
};

const deleteTicket = async (req, res, next) => {
  try {
    await Ticket.findByIdAndDelete(req.params.id);
    req.flash('success', 'Ticket permanently deleted');
    res.redirect('/admin/dashboard');
  } catch (err) { next(err); }
};

const deletePetition = async (req, res, next) => {
  try {
    await Petition.findByIdAndDelete(req.params.id);
    req.flash('success', 'Petition permanently deleted');
    res.redirect('/petitions');
  } catch (err) { next(err); }
};

const deleteIncident = async (req, res, next) => {
  try {
    await Incident.findByIdAndDelete(req.params.id);
    req.flash('success', 'Incident permanently deleted');
    res.redirect('/incidents');
  } catch (err) { next(err); }
};

module.exports = { dashboard, toggleUser, closeTicket, deleteTicket, deletePetition, deleteIncident };
