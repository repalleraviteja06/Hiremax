const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const morgan = require('morgan');
const { attachUser } = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const feedRoutes = require('./routes/feedRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(methodOverride('_method'));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(attachUser);
app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});

app.get('/', (req, res) => {
  if (req.user) return res.redirect('/feed');
  return res.render('home');
});

app.use(authRoutes);
app.use('/posts', postRoutes);
app.use('/feed', feedRoutes);

app.use((err, req, res, next) => {
  if (err.message.includes('Only image files')) return res.status(400).send(err.message);
  console.error(err);
  return res.status(500).send('Something went wrong');
});

module.exports = app;
