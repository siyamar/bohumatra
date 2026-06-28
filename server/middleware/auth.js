const jwt = require('jsonwebtoken');
const { unauthorized, forbidden } = require('../utils/response');

/**
 * Verify JWT from Authorization header (Bearer <token>).
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res, 'No token provided');
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, email }
    next();
  } catch (err) {
    return unauthorized(res, 'Invalid or expired token');
  }
};

/**
 * Restrict route to admin-only.
 */
const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return forbidden(res, 'Admin access required');
  }
  next();
};

module.exports = { protect, adminOnly };
