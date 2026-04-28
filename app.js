const express    = require('express');
const path       = require('path');
const session    = require('express-session');
const MongoStore = require('connect-mongo');
const flash      = require('connect-flash');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const Ticket = require('./models/Ticket');

const app = express();

// ── View engine ──────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static assets ────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Body parsers ─────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Cookie parser — needed for reading JWT from req.cookies ──────────────────
app.use(cookieParser());

// ── Session ──────────────────────────────────────────────────────────────────
app.use(
  session({
    secret:            process.env.SESSION_SECRET || 'dev_secret_change_in_prod',
    resave:            false,
    saveUninitialized: false,
    store:             MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true },
  })
);

// ── Flash messages ───────────────────────────────────────────────────────────
app.use(flash());

// ── Global template locals ───────────────────────────────────────────────────
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error   = req.flash('error');
  res.locals.user    = req.session.user || null;
  res.locals.path    = req.path;

  // Unread notification count for the bell icon
  if (req.session?.user) {
    const Notification = require('./models/Notification');
    Notification.countDocuments({ user: req.session.user._id, read: false })
      .then(count => { res.locals.unreadCount = count; next(); })
      .catch(() => { res.locals.unreadCount = 0; next(); });
  } else {
    res.locals.unreadCount = 0;
    next();
  }
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.get('/', async (req, res, next) => {
  try {
    const [recentTickets, totalTickets, totalResolved] = await Promise.all([
      Ticket.find().sort({ createdAt: -1 }).limit(5).select('title category upvoteCount'),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: 'resolved' }),
    ]);
    res.render('home', { title: 'Home', recentTickets, totalTickets, totalResolved });
  } catch (err) { next(err); }
});

app.use('/auth',      require('./routes/authRoutes'));
app.use('/tickets',   require('./routes/ticketRoutes'));
app.use('/votes',     require('./routes/voteRoutes'));
app.use('/comments',  require('./routes/commentRoutes'));
app.use('/authority', require('./routes/authorityRoutes'));
app.use('/admin',     require('./routes/adminRoutes'));
app.use('/petitions', require('./routes/petitionRoutes'));
app.use('/incidents', require('./routes/incidentRoutes'));
app.use('/cctv',      require('./routes/cctvRoutes'));
app.use('/dashboard',     require('./routes/dashboardRoutes'));
app.use('/search',        require('./routes/searchRoutes'));
app.use('/notifications', require('./routes/notificationRoutes'));
app.use('/reports',       require('./routes/reportRoutes'));

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const err = new Error('Page not found');
  err.statusCode = 404;
  next(err);
});

// ── Central error handler ────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
