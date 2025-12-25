const User = require('../models/User');

module.exports = async function adminOnly(req, res, next) {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const user = await User.findById(req.user.userId).select('role');
    
    if (!user) {
      console.warn(`Admin access attempt with invalid user ID: ${req.user.userId}`);
      return res.status(401).json({ error: 'User not found' });
    }
    
    if (user.role !== 'admin') {
      console.warn(`Non-admin user attempted admin access: ${req.user.userId}`);
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    next();
  } catch (err) {
    console.error('Admin middleware error:', err);
    next(err);
  }
};
