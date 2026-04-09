import nodemailer from 'nodemailer';

function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('Missing SMTP_HOST/SMTP_USER/SMTP_PASS env vars');
  }

  return nodemailer.createTransport({
    host,
    port,
    auth: { user, pass },
  });
}

export async function sendMail({ to, subject, html }) {
  const from = process.env.MAIL_FROM;
  if (!from) {
    throw new Error('Missing MAIL_FROM env var');
  }

  const transporter = getTransport();
  await transporter.sendMail({ from, to, subject, html });
}
