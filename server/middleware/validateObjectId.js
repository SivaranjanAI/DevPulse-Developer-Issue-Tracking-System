const mongoose = require('mongoose');

module.exports = (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid issue ID format' });
  }
  next();
};
