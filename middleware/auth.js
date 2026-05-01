module.exports = {
  ensureAuth: (req, res, next) => {
    if (req.isAuthenticated()) return next();
    req.flash('error_msg', 'Veuillez vous connecter pour accéder à cette page');
    res.redirect('/auth/login');
  },
  ensureGuest: (req, res, next) => {
    if (!req.isAuthenticated()) return next();
    res.redirect('/');
  }
};
