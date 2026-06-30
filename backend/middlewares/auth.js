const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authenticateJWT = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kidslmssupersecretjwtkey123!');
      
      // Verify user still exists and is active
      const user = await User.findByPk(decoded.id);
      if (!user) {
        return res.status(401).json({ error: 'User no longer exists' });
      }
      if (!user.is_active) {
        return res.status(403).json({ error: 'User account is suspended' });
      }

      req.user = user;
      next();
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Access token expired', code: 'TOKEN_EXPIRED' });
      }
      return res.status(403).json({ error: 'Invalid access token' });
    }
  } else {
    return res.status(401).json({ error: 'Authorization header missing or malformed' });
  }
};

const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: You do not have permission to perform this action' });
    }

    next();
  };
};

module.exports = {
  authenticateJWT,
  requireRoles
};
