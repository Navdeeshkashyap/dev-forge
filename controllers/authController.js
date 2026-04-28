const User = require('../models/User');
const { sendTokenCookie } = require('../utils/generateToken');

const showRegister = (req, res) => res.render('auth/register', { title: 'Register' });

const register = async (req, res) => {
  try {
    const { name, email, collegeId, password } = req.body;

    const existing = await User.findOne({ $or: [{ email }, { collegeId }] });
    if (existing) {
      req.flash('error', 'An account with that email or college ID already exists');
      return res.redirect('/auth/register');
    }

    const user = await User.create({ name, email, collegeId, password, role: 'student' });

    // Set session for navbar rendering + JWT cookie for API auth
    req.session.user = { _id: user._id, name: user.name, role: user.role };
    sendTokenCookie(res, user);

    req.flash('success', `Welcome to Resolve, ${user.name}!`);
    res.redirect('/tickets');
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/auth/register');
  }
};

const showLogin = (req, res) => res.render('auth/login', { title: 'Login' });

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // select('+password') because password field has select:false in the schema
    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.isActive) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    // All roles get session (for navbar) — students also get JWT cookie
    req.session.user = {
      _id:                user._id,
      name:               user.name,
      email:              user.email,
      role:               user.role,
      assignedCategories: user.assignedCategories,
    };

    if (user.role === 'student') {
      sendTokenCookie(res, user);
      req.flash('success', `Welcome back, ${user.name}!`);
      return res.redirect('/tickets');
    }

    req.flash('success', `Welcome back, ${user.name}!`);
    if (user.role === 'authority') return res.redirect('/authority/dashboard');
    if (user.role === 'admin' || user.role === 'moderator') return res.redirect('/admin/dashboard');
    res.redirect('/');
  } catch {
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/auth/login');
  }
};

const logout = (req, res) => {
  res.clearCookie('token');
  req.session.destroy(() => res.redirect('/auth/login'));
};

module.exports = { showRegister, register, showLogin, login, logout };
