const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const match = /^Bearer (.+)$/i.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!payload.id || !payload.role) throw new Error('Missing claims');
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
