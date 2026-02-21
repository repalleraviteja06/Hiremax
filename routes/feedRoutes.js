const express = require('express');
const Post = require('../models/Post');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = 4;
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find()
      .populate('author', 'username')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Post.countDocuments()
  ]);

  const totalPages = Math.max(Math.ceil(totalPosts / limit), 1);

  return res.render('feed', {
    posts,
    page,
    totalPages,
    user: req.user
  });
});

router.get('/u/:username', requireAuth, async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = 8;
  const skip = (page - 1) * limit;

  const profileUser = await User.findOne({ username: req.params.username }).select('_id username');
  if (!profileUser) return res.status(404).send('User not found');

  const [posts, totalPosts] = await Promise.all([
    Post.find({ author: profileUser._id })
      .populate('author', 'username')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Post.countDocuments({ author: profileUser._id })
  ]);
  const totalPages = Math.max(Math.ceil(totalPosts / limit), 1);

  return res.render('profile', {
    profileUsername: profileUser.username,
    posts,
    page,
    totalPages,
    user: req.user
  });
});

module.exports = router;
