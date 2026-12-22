// Protects routes: reads "Authorization: Bearer <token>", checks it, and puts the admin on req.admin.
const prisma = require('../config/prisma');
const { verifyToken } = require('../utils/tokens');

module.exports = async function requireAdmin(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = verifyToken(token, 'login'); // also rejects tokens older than 7 days
    const admin = await prisma.admin.findUnique({ where: { id } });
    if (!admin) return res.status(401).json({ message: 'Session expired. Please log in again.' });
    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again.' });
  }
};
