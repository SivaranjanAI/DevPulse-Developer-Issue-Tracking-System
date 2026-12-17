const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  if (err.code === 11000) {
    return res.status(400).json({ success: false, message: 'Duplicate field value entered' });
  }
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((field) => field.message).join(', ');
    return res.status(400).json({ success: false, message });
  }

  const status = err.statusCode || err.status || 500;
  if (status >= 500) console.error(err.stack || err.message);
  return res.status(status).json({
    success: false,
    message: status >= 500 ? 'Internal server error' : err.message,
  });
};

module.exports = errorHandler;
