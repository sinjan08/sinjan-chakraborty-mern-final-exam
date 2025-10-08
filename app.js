const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const flash = require('connect-flash');
const session = require('express-session');
const dotenv = require('dotenv');
const INIT_DATABASE = require('./app/config/database');
const adminRoutes = require('./app/routes/adminRoutes');
const userRoutes = require("./app/routes/userRoutes");

dotenv.config();

const app = express();

// ======================
// Middleware Setup
// ======================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static folders
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ======================
// Session & Flash
// ======================
app.use(session({
  cookie: { maxAge: 24 * 60 * 60 * 1000 },
  secret: process.env.SESSION_SECRET || 'keyboard cat',
  resave: false,
  saveUninitialized: false
}));
app.use(flash());

// ======================
// EJS Configuration
// ======================
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layouts/app'); // views/layouts/app.ejs
app.set('views', [
  path.join(__dirname, 'views')
]);

// ======================
// Global Variables for Views
// ======================
app.use((req, res, next) => {
  res.locals.currentRoute = req.path;
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error'),
    warning: req.flash('warning'),
    info: req.flash('info')
  };
  res.locals.breadcrumb = res.locals.breadcrumb || [];
  next();
});

// ======================
// Routes
// ======================
app.use('/admin', adminRoutes);
app.use('/', userRoutes);

// ======================
// 404 Page
// ======================
app.use((req, res) => {
  res.status(404).render('pages/errors/404', { title: "404 - Page Not Found" });
});

// ======================
// Database & Server Init
// ======================
INIT_DATABASE();

const port = process.env.PORT || 5500;
const appName = process.env.APP_NAME || 'Product Management System';

app.listen(port, () => {
  console.log(`${appName} is running on port ${port}. App URL: http://localhost:${port}`);
});

// For Vercel
module.exports = app;
