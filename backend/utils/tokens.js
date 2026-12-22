// JWT helpers. A "login" token lasts 7 days; a "reset" token lasts 10 minutes
// and can only be used to set a new password after the emailed code was verified.
const jwt = require('jsonwebtoken');

const secret = () => process.env.JWT_SECRET;

const signLoginToken = (admin) => jwt.sign({ id: admin.id, purpose: 'login' }, secret(), { expiresIn: '7d' });
const signResetToken = (admin) => jwt.sign({ id: admin.id, purpose: 'reset' }, secret(), { expiresIn: '10m' });

// Returns the payload if valid and made for `purpose`, otherwise throws.
function verifyToken(token, purpose) {
  const payload = jwt.verify(token, secret());
  if (payload.purpose !== purpose) throw new Error('Wrong token type');
  return payload;
}

module.exports = { signLoginToken, signResetToken, verifyToken };
