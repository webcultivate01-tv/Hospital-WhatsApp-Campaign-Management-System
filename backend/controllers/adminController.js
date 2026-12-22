// Admin Management (Super Admin only): list, add, edit, activate/deactivate, reset password, delete.
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { ROLES } = require('../middleware/roles');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normEmail = (e) => String(e || '').trim().toLowerCase();
const fail = (res, status, message) => res.status(status).json({ message });
const serverError = (res, where, error) => {
  console.error(`${where} error:`, error);
  return fail(res, 500, `${where} failed. Please try again.`);
};

// Never send passwordHash / reset fields.
const view = (a) => ({
  id: a.id, name: a.name, email: a.email, role: a.role, isActive: a.isActive,
  lastLoginAt: a.lastLoginAt, createdAt: a.createdAt, createdByName: a.createdBy?.name ?? null,
});
const WITH_CREATOR = { createdBy: { select: { name: true } } };

// Loads :id and refuses to let an admin change their own role/status or delete themselves.
async function target(req, res, { allowSelf = false } = {}) {
  const id = Number(req.params.id);
  const admin = Number.isInteger(id) ? await prisma.admin.findUnique({ where: { id } }) : null;
  if (!admin) { fail(res, 404, 'Admin not found.'); return null; }
  if (!allowSelf && admin.id === req.admin.id) { fail(res, 400, 'You cannot do this to your own account. Use My Account instead.'); return null; }
  return admin;
}

// GET /api/admins?search=&role=&status=active|inactive
exports.list = async (req, res) => {
  try {
    const { search, role, status } = req.query;
    const where = {};
    if (search) where.OR = [{ name: { contains: String(search) } }, { email: { contains: String(search) } }];
    if (ROLES.includes(role)) where.role = role;
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    const admins = await prisma.admin.findMany({ where, include: WITH_CREATOR, orderBy: { createdAt: 'asc' } });
    return res.json({ admins: admins.map(view) });
  } catch (error) {
    return serverError(res, 'Load admins', error);
  }
};

// POST /api/admins  { name, email, password, role }
exports.create = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = normEmail(req.body.email);
    const password = String(req.body.password || '');
    const role = req.body.role || 'admin';
    if (!name) return fail(res, 400, 'Name is required.');
    if (!EMAIL_RE.test(email)) return fail(res, 400, 'Please enter a valid email address.');
    if (!ROLES.includes(role)) return fail(res, 400, 'Invalid role.');
    if (password.length < 8) return fail(res, 400, 'Password must be at least 8 characters.');
    if (await prisma.admin.findUnique({ where: { email } })) return fail(res, 409, 'This email is already in use.');
    const admin = await prisma.admin.create({ data: { name, email, role, passwordHash: await bcrypt.hash(password, 10), createdById: req.admin.id },
      include: WITH_CREATOR,
    });
    return res.status(201).json({ admin: view(admin) });
  } catch (error) {
    return serverError(res, 'Add admin', error);
  }
};

// PUT /api/admins/:id  { name, email, role }
exports.update = async (req, res) => {
  try {
    const admin = await target(req, res, { allowSelf: true });
    if (!admin) return;
    const name = String(req.body.name || '').trim();
    const email = normEmail(req.body.email);
    const role = req.body.role || admin.role;
    if (!name) return fail(res, 400, 'Name is required.');
    if (!EMAIL_RE.test(email)) return fail(res, 400, 'Please enter a valid email address.');
    if (!ROLES.includes(role)) return fail(res, 400, 'Invalid role.');
    if (admin.id === req.admin.id && role !== admin.role) return fail(res, 400, 'You cannot change your own role.');
    const taken = await prisma.admin.findUnique({ where: { email } });
    if (taken && taken.id !== admin.id) return fail(res, 409, 'This email is already in use.');
    const updated = await prisma.admin.update({ where: { id: admin.id }, data: { name, email, role }, include: WITH_CREATOR });
    const changes = [
      admin.name !== name && 'name', admin.email !== email && 'email', admin.role !== role && `role ${admin.role} → ${role}`,
    ].filter(Boolean);
      } catch (error) {
    return serverError(res, 'Update admin', error);
  }
};

// PATCH /api/admins/:id/status  { isActive }
exports.setStatus = async (req, res) => {
  try {
    const admin = await target(req, res);
    if (!admin) return;
    if (typeof req.body.isActive !== 'boolean') return fail(res, 400, 'isActive must be true or false.');
    const updated = await prisma.admin.update({ where: { id: admin.id }, data: { isActive: req.body.isActive }, include: WITH_CREATOR });
    return res.json({ admin: view(updated) });
  } catch (error) {
    return serverError(res, 'Change status', error);
  }
};

// PUT /api/admins/:id/password  { newPassword }  -> Super Admin sets a new password for someone else
exports.resetPassword = async (req, res) => {
  try {
    const admin = await target(req, res);
    if (!admin) return;
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 8) return fail(res, 400, 'Password must be at least 8 characters.');
    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date(), resetCodeHash: null, resetCodeExpires: null, resetAttempts: 0 },
    });
    return res.json({ message: 'Password updated.' });
  } catch (error) {
    return serverError(res, 'Reset password', error);
  }
};

// DELETE /api/admins/:id
exports.remove = async (req, res) => {
  try {
    const admin = await target(req, res);
    if (!admin) return;
    await prisma.admin.delete({ where: { id: admin.id } });
    return res.json({ message: 'Admin deleted.' });
  } catch (error) {
    return serverError(res, 'Delete admin', error);
  }
};
