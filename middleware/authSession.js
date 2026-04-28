// Verifies authority/admin session set by the login controller.
const authSession = (req, res, next) => {
  if (!req.session?.user) {
    req.flash('error', 'Please log in to continue');
    return res.redirect('/auth/login');
  }
  req.user = req.session.user;
  next();
};

module.exports = authSession;
