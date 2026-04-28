// Factory: returns a middleware that blocks any role not in allowedRoles.
// Works with both JWT and session auth since both set req.user.
//
// Usage: router.get('/admin', authSession, roleGuard('admin'), handler)
const roleGuard = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    req.flash('error', 'Please log in to continue');
    return res.redirect('/auth/login');
  }
  if (!allowedRoles.includes(req.user.role)) {
    req.flash('error', 'You do not have permission to access that page');
    return res.redirect('/');
  }
  next();
};

module.exports = roleGuard;
