import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

export async function sendOtpEmail(toEmail, otp) {
  const t = getTransporter();

  if (!t) {
    // No SMTP configured — fall back to logging so local dev still works.
    console.info(`[TrendCart backend] (SMTP not configured) OTP for ${toEmail}: ${otp}`);
    return { delivered: false };
  }

  await t.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: toEmail,
    subject: 'Your TrendCart login OTP',
    text: `Your OTP is ${otp}. It expires in 5 minutes.`,
    html: `<p>Your TrendCart OTP is <strong style="font-size:20px">${otp}</strong>.</p><p>It expires in 5 minutes. If you didn't request this, ignore this email.</p>`,
  });

  return { delivered: true };
}
