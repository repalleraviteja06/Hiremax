const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function attachUser(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId).select('-password');
    req.user = user || null;
    return next();
  } catch (err) {
    req.user = null;
    return next();
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    if (req.accepts('json')) return res.status(401).json({ message: 'Unauthorized' });
    return res.redirect('/login');
  }
  return next();
}

module.exports = { attachUser, requireAuth };
