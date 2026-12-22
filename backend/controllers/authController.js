// Everything the admin panel needs so far: login, My Account (profile + password), forgot password.
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { signLoginToken, signResetToken, verifyToken } = require('../utils/tokens');
const { generateCode, hashCode } = require('../utils/otp');
const { sendResetCode } = require('../utils/email');

const MAX_ATTEMPTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normEmail = (e) => String(e || '').trim().toLowerCase();
// What the frontend is allowed to see (never the password hash or reset code).
const publicAdmin = (a) => ({ id: a.id, name: a.name, email: a.email, role: a.role });
const fail = (res, status, message) => res.status(status).json({ message });
// Used in every catch block: log the real error, send a safe message to the frontend.
const serverError = (res, where, error) => {
  console.error(`${where} error:`, error);
  return fail(res, 500, `${where} failed. Please try again.`);
};

// POST /api/auth/login  { email, password }  -> 7-day token
exports.login = async (req, res) => {
  try {
    const email = normEmail(req.body.email);
    const admin = await prisma.admin.findUnique({ where: { email } });
    const ok = admin && (await bcrypt.compare(String(req.body.password || ''), admin.passwordHash));
    if (!ok) return fail(res, 401, 'Invalid email or password.');
    if (!admin.isActive) return fail(res, 403, 'This account has been deactivated. Contact a Super Admin.');
    await prisma.admin.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
    return res.json({ token: signLoginToken(admin), admin: publicAdmin(admin) });
  } catch (error) {
    return serverError(res, 'Login', error);
  }
};

// GET /api/auth/me  -> current admin (used to restore the session)
exports.getMe = async (req, res) => {
  try {
    return res.json({ admin: publicAdmin(req.admin) });
  } catch (error) {
    return serverError(res, 'Get me', error);
  }
};

// PUT /api/auth/me  { name, email }  -> My Account: profile details
exports.updateProfile = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = normEmail(req.body.email);
    if (!name) return fail(res, 400, 'Name is required.');
    if (!EMAIL_RE.test(email)) return fail(res, 400, 'Please enter a valid email address.');
    const taken = await prisma.admin.findUnique({ where: { email } });
    if (taken && taken.id !== req.admin.id) return fail(res, 409, 'This email is already in use.');
    const admin = await prisma.admin.update({ where: { id: req.admin.id }, data: { name, email } });
    return res.json({ admin: publicAdmin(admin) });
  } catch (error) {
    return serverError(res, 'Update profile', error);
  }
};

// PUT /api/auth/password  { currentPassword, newPassword }  -> My Account: change password (old one known)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!(await bcrypt.compare(String(currentPassword || ''), req.admin.passwordHash))) {
      return fail(res, 400, 'Current password is incorrect.');
    }
    if (String(newPassword || '').length < 8) return fail(res, 400, 'New password must be at least 8 characters.');
    if (newPassword === currentPassword) return fail(res, 400, 'New password must be different from the current one.');
    await prisma.admin.update({ where: { id: req.admin.id }, data: { passwordHash: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date() } });
    // Other devices are signed out; hand this one a fresh token so the user stays logged in.
    return res.json({ message: 'Password changed successfully.', token: signLoginToken(req.admin) });
  } catch (error) {
    return serverError(res, 'Change password', error);
  }
};

// ---- Forgot password (also used from My Account when the old password is not known) ----

// POST /api/auth/forgot-password  { email }  -> emails a 6-digit code.
// Same answer whether or not the account exists, so nobody can discover which emails are admins.
exports.forgotPassword = async (req, res) => {
  try {
    const email = normEmail(req.body.email);
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (admin) {
      const code = generateCode();
      await prisma.admin.update({
        where: { id: admin.id },
        data: { resetCodeHash: hashCode(code), resetCodeExpires: new Date(Date.now() + 10 * 60 * 1000), resetAttempts: 0 },
      });
      await sendResetCode(admin.email, code);
    }
    return res.json({ message: 'If an account exists, a verification code has been sent.' });
  } catch (error) {
    return serverError(res, 'Forgot password', error);
  }
};

// POST /api/auth/verify-code  { email, code }  -> short-lived resetToken
exports.verifyCode = async (req, res) => {
  try {
    const admin = await prisma.admin.findUnique({ where: { email: normEmail(req.body.email) } });
    if (!admin || !admin.resetCodeHash || admin.resetCodeExpires < new Date()) {
      return fail(res, 400, 'Invalid or expired code.');
    }
    if (admin.resetAttempts >= MAX_ATTEMPTS) return fail(res, 429, 'Too many incorrect attempts. Please request a new code.');
    if (hashCode(String(req.body.code || '')) !== admin.resetCodeHash) {
      await prisma.admin.update({ where: { id: admin.id }, data: { resetAttempts: { increment: 1 } } });
      return fail(res, 400, 'Invalid or expired code.');
    }
    return res.json({ resetToken: signResetToken(admin) });
  } catch (error) {
    return serverError(res, 'Verify code', error);
  }
};

// POST /api/auth/reset-password  { resetToken, newPassword }  -> sets the new password
exports.resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (String(newPassword || '').length < 8) return fail(res, 400, 'Password must be at least 8 characters.');

    let id;
    try {
      ({ id } = verifyToken(resetToken, 'reset'));
    } catch {
      return fail(res, 400, 'Reset session expired. Please start again.'); // bad or expired token, not a server bug
    }

    await prisma.admin.update({
      where: { id },
      data: { passwordHash: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date(), resetCodeHash: null, resetCodeExpires: null, resetAttempts: 0 },
    });
    return res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    return serverError(res, 'Reset password', error);
  }
};
