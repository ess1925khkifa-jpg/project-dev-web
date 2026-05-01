const express = require('express');
const router = express.Router();
const Artwork = require('../models/Artwork');

router.get('/', async (req, res) => {
  try {
    const artworks = await Artwork.find()
      .populate('artist', 'name avatar specialty')
      .sort({ createdAt: -1 })
      .limit(12);
    res.render('index', { artworks });
  } catch (err) {
    res.render('index', { artworks: [] });
  }
});

module.exports = router;
