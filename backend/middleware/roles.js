// Role guards. Roles: super_admin (manages admins) | admin (full access to modules) | viewer (read-only).
// Always use after requireAdmin, which sets req.admin.
const ROLES = ['super_admin', 'admin', 'viewer'];

const requireRole = (...allowed) => (req, res, next) => {
  if (!allowed.includes(req.admin.role)) return res.status(403).json({ message: 'You do not have permission to do this.' });
  next();
};

// Viewers may only read: blocks POST / PUT / PATCH / DELETE.
const blockViewerWrites = (req, res, next) => {
  if (req.admin.role === 'viewer' && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return res.status(403).json({ message: 'Viewers have read-only access.' });
  }
  next();
};

module.exports = { ROLES, requireRole, blockViewerWrites };
