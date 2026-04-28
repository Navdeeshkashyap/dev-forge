const Incident = require('../models/Incident');
const Zone     = require('../models/Zone');

const index = async (req, res, next) => {
  try {
    const incidents = await Incident.find()
      .sort({ createdAt: -1 })
      .populate('reportedBy', 'name');
    res.render('incidents/index', { title: 'Security Incidents', incidents });
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { title, description, incidentType, location } = req.body;
    const attachments = req.files ? req.files.map((f) => '/uploads/' + f.filename) : [];

    const zones = await Zone.find({}, 'name');
    const footageRequests = zones.map((z) => ({
      zone:      z.name,
      timeRange: 'At time of incident — please specify during review',
      status:    'pending',
    }));

    await Incident.create({
      title, description, incidentType, location,
      reportedBy: req.user._id,
      attachments, footageRequests,
    });

    req.flash('success', 'Incident reported. CCTV review requests auto-generated for all zones.');
    res.redirect('/incidents');
  } catch (err) { next(err); }
};

const detail = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('reportedBy', 'name collegeId')
      .populate('linkedIncidents', 'title incidentType status');
    if (!incident) { const err = new Error('Incident not found'); err.statusCode = 404; return next(err); }
    res.render('incidents/detail', { title: incident.title, incident });
  } catch (err) { next(err); }
};

module.exports = { index, create, detail };
