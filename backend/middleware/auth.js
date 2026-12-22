// Protects routes: reads "Authorization: Bearer <token>", checks it, and puts the admin on req.admin.
// Checked against the database on every request, so deactivating or deleting an admin takes effect immediately.
const prisma = require('../config/prisma');
const { verifyToken } = require('../utils/tokens');

module.exports = async function requireAdmin(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id, iat } = verifyToken(token, 'login'); // also rejects tokens older than 7 days
    const admin = await prisma.admin.findUnique({ where: { id } });
    // A password change/reset ends every session issued before it.
    if (!admin || !admin.isActive || Math.floor(admin.passwordChangedAt.getTime() / 1000) > iat) return res.status(401).json({ message: 'Session expired. Please log in again.' });
    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again.' });
  }
};
