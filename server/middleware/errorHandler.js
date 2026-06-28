/**
 * Global error-handling middleware.
 * Must be registered LAST in app.use() chain.
 */
const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err);

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation error', details: messages });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({ success: false, message: err.message || 'Internal Server Error' });
};

module.exports = errorHandler;
