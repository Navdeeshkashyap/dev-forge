const Zone     = require('../models/Zone');
const Incident = require('../models/Incident');

const map = async (req, res, next) => {
  try {
    const [zones, incidents] = await Promise.all([
      Zone.find().sort({ name: 1 }),
      Incident.find({ status: { $ne: 'resolved' } })
        .select('location incidentType status createdAt title')
        .sort({ createdAt: -1 }).limit(30),
    ]);

    res.render('cctv/map', {
      title:     'CCTV Coverage Map',
      zones:     JSON.stringify(zones),
      incidents: JSON.stringify(incidents),
      zonesList: zones,
      isAdmin:   req.session?.user?.role === 'admin',
    });
  } catch (err) { next(err); }
};

const createZone = async (req, res, next) => {
  try {
    const { name, description, cameraCount, coveragePercentage, svgColor } = req.body;
    await Zone.create({ name, description, cameraCount, coveragePercentage, svgColor });
    req.flash('success', 'Zone created — click it on the map to set its position');
    res.redirect('/cctv/map');
  } catch (err) { next(err); }
};

const addBlindSpot = async (req, res, next) => {
  try {
    const { description } = req.body;
    await Zone.findByIdAndUpdate(req.params.id, {
      $push: { blindSpots: { description, reportedBy: req.user._id } },
    });
    req.flash('success', 'Blind spot reported');
    res.redirect('/cctv/map');
  } catch (err) { next(err); }
};

// Called via fetch() from the admin placement UI — saves percentage x/y to the zone
const saveZonePosition = async (req, res, next) => {
  try {
    const { mapX, mapY } = req.body;
    await Zone.findByIdAndUpdate(req.params.id, {
      mapX: parseFloat(mapX),
      mapY: parseFloat(mapY),
    });
    res.json({ ok: true });
  } catch (err) { next(err); }
};

module.exports = { map, createZone, addBlindSpot, saveZonePosition };
