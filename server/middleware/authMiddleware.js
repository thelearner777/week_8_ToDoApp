const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

module.exports = function protect(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
  if (!match) return res.status(401).json({ message: 'Please log in to access your tasks.' });
  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!mongoose.isObjectIdOrHexString(payload.id)) throw new Error('Invalid user ID');
    req.userId = payload.id;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
};
