const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function wantsJson(req) {
  const accept = req.get('accept') || '';
  if (req.is('application/json')) return true;
  return accept.includes('application/json') && !accept.includes('text/html');
}

router.get('/signup', (req, res) => {
  res.render('auth/signup', { error: null });
});

router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body || {};
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      if (wantsJson(req)) return res.status(400).json({ message: 'User already exists' });
      return res.status(400).render('auth/signup', { error: 'User already exists' });
    }

    const user = await User.create({ username, email, password });
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

    if (wantsJson(req)) return res.status(201).json({ message: 'Signup successful' });
    return res.redirect('/feed');
  } catch (err) {
    console.error('Signup error:', err.message);
    if (wantsJson(req)) return res.status(500).json({ message: 'Signup failed', detail: err.message });
    return res.status(500).render('auth/signup', { error: 'Signup failed' });
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login', { error: null });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email });
    if (!user) {
      if (wantsJson(req)) return res.status(400).json({ message: 'Invalid credentials' });
      return res.status(400).render('auth/login', { error: 'Invalid credentials' });
    }

    const ok = await user.comparePassword(password);
    if (!ok) {
      if (wantsJson(req)) return res.status(400).json({ message: 'Invalid credentials' });
      return res.status(400).render('auth/login', { error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

    if (wantsJson(req)) return res.json({ message: 'Login successful' });
    return res.redirect('/feed');
  } catch (err) {
    console.error('Login error:', err.message);
    if (wantsJson(req)) return res.status(500).json({ message: 'Login failed', detail: err.message });
    return res.status(500).render('auth/login', { error: 'Login failed' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  if (wantsJson(req)) return res.json({ message: 'Logged out' });
  return res.redirect('/login');
});

module.exports = router;
