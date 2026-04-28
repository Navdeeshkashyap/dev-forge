const { verifyToken } = require('../utils/generateToken');
const User = require('../models/User');

// Accepts EITHER a valid session (authority/admin) OR a valid JWT cookie (student).
// This means a logged-in admin can reach every protected route without a JWT.
const authJwt = async (req, res, next) => {
  // 1. Session-based auth (authority, admin, moderator)
  if (req.session?.user) {
    req.user = req.session.user;
    return next();
  }

  // 2. JWT cookie auth (students)
  try {
    const token = req.cookies?.token;
    if (!token) throw new Error('no token');

    const decoded = verifyToken(token);
    const user    = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      res.clearCookie('token');
      throw new Error('user not found');
    }

    req.user = user;
    return next();
  } catch {
    res.clearCookie('token');
    if (req.accepts('json') && !req.accepts('html')) {
      return res.status(401).json({ error: 'Please log in to continue' });
    }
    req.flash('error', 'Please log in to continue');
    res.redirect('/auth/login');
  }
};

module.exports = authJwt;
