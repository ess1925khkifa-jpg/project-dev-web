const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const { ensureGuest } = require('../middleware/auth');

// GET Login
router.get('/login', ensureGuest, (req, res) => res.render('login'));

// GET Register
router.get('/register', ensureGuest, (req, res) => res.render('register'));

// POST Register
router.post('/register', ensureGuest, async (req, res) => {
  const { name, email, password, password2, specialty } = req.body;
  let errors = [];

  if (!name || !email || !password) errors.push('Tous les champs sont requis');
  if (password !== password2) errors.push('Les mots de passe ne correspondent pas');
  if (password && password.length < 6) errors.push('Le mot de passe doit faire au moins 6 caractères');

  if (errors.length > 0) return res.render('register', { errors, name, email, specialty });

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      errors.push('Cet email est déjà utilisé');
      return res.render('register', { errors, name, email, specialty });
    }
    const user = await User.create({ name, email, password, specialty });
    req.flash('success_msg', 'Compte créé ! Vous pouvez vous connecter.');
    res.redirect('/auth/login');
  } catch (err) {
    req.flash('error_msg', 'Erreur lors de l\'inscription');
    res.redirect('/auth/register');
  }
});

// POST Login
router.post('/login', ensureGuest, (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/auth/login',
    failureFlash: true
  })(req, res, next);
});

// GET Logout
router.get('/logout', (req, res) => {
  req.logout(err => {
    req.flash('success_msg', 'Déconnexion réussie');
    res.redirect('/auth/login');
  });
});

module.exports = router;
