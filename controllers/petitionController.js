const Petition  = require('../models/Petition');
const { CATEGORIES } = require('../utils/constants');

const index = async (req, res, next) => {
  try {
    const petitions = await Petition.find()
      .sort({ signatureCount: -1 })
      .populate('createdBy', 'name');
    res.render('petitions/index', { title: 'Petitions', petitions });
  } catch (err) { next(err); }
};

const detail = async (req, res, next) => {
  try {
    const petition = await Petition.findById(req.params.id)
      .populate('createdBy', 'name collegeId')
      .populate('signers', 'name');
    if (!petition) {
      const err = new Error('Petition not found'); err.statusCode = 404; return next(err);
    }
    const currentUserId = req.session?.user?._id?.toString();
    const hasSigned = currentUserId
      ? petition.signers.some(s => s._id.toString() === currentUserId)
      : false;
    res.render('petitions/detail', { title: petition.title, petition, hasSigned });
  } catch (err) { next(err); }
};

const showCreate = (req, res) =>
  res.render('petitions/create', { title: 'New Petition', CATEGORIES });

const create = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    const petition = await Petition.create({ title, description, category, createdBy: req.user._id });
    req.flash('success', 'Petition created');
    res.redirect(`/petitions/${petition._id}`);
  } catch (err) { next(err); }
};

const sign = async (req, res, next) => {
  try {
    const petition = await Petition.findById(req.params.id);
    if (!petition) { const err = new Error('Petition not found'); err.statusCode = 404; return next(err); }
    const alreadySigned = petition.signers.some(s => s.toString() === req.user._id.toString());
    if (!alreadySigned) {
      petition.signers.push(req.user._id);
      petition.signatureCount += 1;
      await petition.save();
      req.flash('success', 'Petition signed!');
    } else {
      req.flash('error', 'You have already signed this petition');
    }
    res.redirect(`/petitions/${req.params.id}`);
  } catch (err) { next(err); }
};

module.exports = { index, detail, showCreate, create, sign };
