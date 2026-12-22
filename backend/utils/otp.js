// 6-digit one-time code for "forgot password". Only a hash is stored in the database.
const crypto = require('crypto');

const generateCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
const hashCode = (code) => crypto.createHash('sha256').update(code + process.env.JWT_SECRET).digest('hex');

module.exports = { generateCode, hashCode };
