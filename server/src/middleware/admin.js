module.exports = function adminOnly(req, res, next) {
  console.log(req)
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  if (req.user.role) {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    return next();
  }
  const User = require('../models/User');

  User.findById(req.user.userId).then(u => {
    console.log()
    if (!u) return res.status(401).json({ error: 'Unauthorized' });
    if (u.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    next();
  }).catch(err => next(err));
};
