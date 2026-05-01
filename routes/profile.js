const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Artwork = require('../models/Artwork');
const upload = require('../middleware/upload');
const { ensureAuth } = require('../middleware/auth');

// GET My profile
router.get('/', ensureAuth, async (req, res) => {
  try {
    const artworks = await Artwork.find({ artist: req.user._id }).sort({ createdAt: -1 });
    res.render('profile', { profileUser: req.user, artworks, isOwner: true });
  } catch (err) {
    res.redirect('/');
  }
});

// GET Public profile
router.get('/:id', async (req, res) => {
  try {
    const profileUser = await User.findById(req.params.id);
    if (!profileUser) return res.redirect('/');
    const artworks = await Artwork.find({ artist: req.params.id }).sort({ createdAt: -1 });
    const isOwner = req.user && req.user._id.toString() === req.params.id;
    res.render('profile', { profileUser, artworks, isOwner });
  } catch (err) {
    res.redirect('/');
  }
});

// GET Settings
router.get('/settings/edit', ensureAuth, (req, res) => res.render('settings'));

// POST Update settings
router.post('/settings/edit', ensureAuth, upload.single('avatar'), async (req, res) => {
  try {
    const { name, bio, specialty, theme, instagram, twitter, website } = req.body;
    const updates = {
      name, bio, specialty, theme,
      socialLinks: { instagram: instagram || '', twitter: twitter || '', website: website || '' }
    };
    if (req.file) updates.avatar = '/uploads/' + req.file.filename;
    await User.findByIdAndUpdate(req.user._id, updates);
    req.flash('success_msg', 'Profil mis à jour avec succès !');
    res.redirect('/profile');
  } catch (err) {
    req.flash('error_msg', 'Erreur lors de la mise à jour');
    res.redirect('/profile/settings/edit');
  }
});

// POST Change password
router.post('/settings/password', ensureAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (newPassword !== confirmPassword) {
      req.flash('error_msg', 'Les mots de passe ne correspondent pas');
      return res.redirect('/profile/settings/edit');
    }
    const user = await User.findById(req.user._id);
    const match = await user.comparePassword(currentPassword);
    if (!match) {
      req.flash('error_msg', 'Mot de passe actuel incorrect');
      return res.redirect('/profile/settings/edit');
    }
    user.password = newPassword;
    await user.save();
    req.flash('success_msg', 'Mot de passe modifié avec succès !');
    res.redirect('/profile');
  } catch (err) {
    req.flash('error_msg', 'Erreur lors du changement de mot de passe');
    res.redirect('/profile/settings/edit');
  }
});

module.exports = router;
