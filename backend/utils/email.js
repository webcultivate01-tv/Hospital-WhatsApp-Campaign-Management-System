// Sends the verification code by email (SMTP settings come from .env).
// If SMTP is not configured (local development) the code is printed in the terminal instead.
const nodemailer = require('nodemailer');

async function sendResetCode(to, code) {
  if (!process.env.SMTP_HOST) {
    console.log(`[DEV] Password reset code for ${to}: ${code}`);
    return;
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: 'Your HWCMS verification code',
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });
}

module.exports = { sendResetCode };
