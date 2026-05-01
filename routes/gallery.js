const express = require('express');
const router = express.Router();
const Artwork = require('../models/Artwork');
const upload = require('../middleware/upload');
const { ensureAuth } = require('../middleware/auth');

// GET All artworks
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};
    if (category && category !== 'Tous') query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };

    const artworks = await Artwork.find(query)
      .populate('artist', 'name avatar specialty')
      .sort({ createdAt: -1 });

    const categories = ['Tous', 'Peinture', 'Dessin', 'Sculpture', 'Photographie', 'Art Numérique', 'Illustration', 'Autre'];
    res.render('gallery', { artworks, categories, currentCategory: category || 'Tous', search: search || '' });
  } catch (err) {
    res.redirect('/');
  }
});

// GET Upload form
router.get('/upload', ensureAuth, (req, res) => res.render('upload'));

// POST Upload artwork
router.post('/upload', ensureAuth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      req.flash('error_msg', 'Veuillez sélectionner une image');
      return res.redirect('/gallery/upload');
    }
    await Artwork.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      image: '/uploads/' + req.file.filename,
      artist: req.user._id
    });
    req.flash('success_msg', 'Œuvre publiée avec succès !');
    res.redirect('/');
  } catch (err) {
    req.flash('error_msg', 'Erreur lors de l\'upload');
    res.redirect('/gallery/upload');
  }
});

// GET Single artwork
router.get('/:id', async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id).populate('artist', 'name avatar specialty bio');
    if (!artwork) return res.redirect('/gallery');
    artwork.views += 1;
    await artwork.save();
    res.render('artwork', { artwork });
  } catch (err) {
    res.redirect('/gallery');
  }
});

// POST Like
router.post('/:id/like', ensureAuth, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    const idx = artwork.likes.indexOf(req.user._id);
    if (idx === -1) artwork.likes.push(req.user._id);
    else artwork.likes.splice(idx, 1);
    await artwork.save();
    res.json({ likes: artwork.likes.length });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// DELETE Artwork
router.delete('/:id', ensureAuth, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (artwork.artist.toString() !== req.user._id.toString()) return res.status(403).json({ error: 'Non autorisé' });
    await artwork.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur' });
  }
});

module.exports = router;
