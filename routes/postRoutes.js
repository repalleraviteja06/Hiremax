const express = require('express');
const Post = require('../models/Post');
const upload = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function wantsJson(req) {
  const accept = req.get('accept') || '';
  if (req.is('application/json')) return true;
  return accept.includes('application/json') && !accept.includes('text/html');
}

router.get('/new', requireAuth, (req, res) => {
  res.render('posts/new', { error: null });
});

router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).render('posts/new', { error: 'Image is required' });

    await Post.create({
      caption: req.body.caption,
      imageUrl: `/uploads/${req.file.filename}`,
      author: req.user._id
    });

    if (wantsJson(req)) return res.status(201).json({ message: 'Post created' });
    return res.redirect('/feed');
  } catch (err) {
    return res.status(500).render('posts/new', { error: 'Could not create post' });
  }
});

router.post('/:id/like', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send('Post not found');

  const userId = String(req.user._id);
  const hasLiked = post.likes.some((id) => String(id) === userId);

  if (hasLiked) {
    post.likes = post.likes.filter((id) => String(id) !== userId);
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();

  if (wantsJson(req)) return res.json({ message: hasLiked ? 'Unliked' : 'Liked', likes: post.likes.length });
  return res.redirect(req.get('referer') || '/feed');
});

router.post('/:id/comments', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send('Post not found');

  const text = (req.body.comment || '').trim();
  if (!text) return res.redirect(req.get('referer') || '/feed');

  post.comments.push({ user: req.user._id, text });
  await post.save();

  if (wantsJson(req)) return res.status(201).json({ message: 'Comment added' });
  return res.redirect(req.get('referer') || '/feed');
});

router.get('/:id/edit', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send('Post not found');
  if (String(post.author) !== String(req.user._id)) return res.status(403).send('Forbidden');

  return res.render('posts/edit', { post, error: null });
});

router.put('/:id', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send('Post not found');
  if (String(post.author) !== String(req.user._id)) return res.status(403).send('Forbidden');

  post.caption = req.body.caption || post.caption;
  await post.save();

  if (wantsJson(req)) return res.json({ message: 'Post updated' });
  return res.redirect('/feed');
});

router.delete('/:id', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).send('Post not found');
  if (String(post.author) !== String(req.user._id)) return res.status(403).send('Forbidden');

  await post.deleteOne();

  if (wantsJson(req)) return res.json({ message: 'Post deleted' });
  return res.redirect('/feed');
});

module.exports = router;
