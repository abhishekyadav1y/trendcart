import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { sendOtpEmail } from '../utils/mailer.js';
import { sendOtpSms } from '../utils/sms.js';

const router = Router();
const MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_TTL_MS = 5 * 60 * 1000;
const randomOtp = () => String(Math.floor(100000 + Math.random() * 900000));

router.post('/send', async (req, res) => {
  const { identifier, name } = req.body || {};
  if (!identifier || (!MOBILE_RE.test(identifier) && !EMAIL_RE.test(identifier))) return res.status(400).json({ ok: false, error: 'Provide a valid 10-digit mobile number or email.' });
  const otp = randomOtp();
  await prisma.otp.deleteMany({ where: { identifier } });
  await prisma.otp.create({ data: { identifier, otp, expiresAt: new Date(Date.now() + OTP_TTL_MS), name: name || identifier } });
  try {
    if (EMAIL_RE.test(identifier)) await sendOtpEmail(identifier, otp); else await sendOtpSms(identifier, otp);
  } catch (err) { console.error('Failed to send OTP:', err.message); }
  res.json({ ok: true, message: `OTP sent to ${identifier}.`, expiresInSec: OTP_TTL_MS / 1000 });
});

router.post('/verify', async (req, res) => {
  const { identifier, otp } = req.body || {};
  const record = await prisma.otp.findFirst({ where: { identifier }, orderBy: { createdAt: 'desc' } });
  if (!record) return res.status(400).json({ ok: false, error: 'No OTP requested for this identifier.' });
  if (new Date() > record.expiresAt) { await prisma.otp.delete({ where: { id: record.id } }); return res.status(400).json({ ok: false, error: 'OTP expired. Please resend.' }); }
  if (String(otp).trim() !== record.otp) return res.status(400).json({ ok: false, error: 'Incorrect OTP.' });
  await prisma.otp.delete({ where: { id: record.id } });
  const user = await prisma.user.upsert({ where: { identifier }, update: { name: record.name }, create: { identifier, name: record.name } });
  const token = jwt.sign({ identifier, name: user.name, userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ ok: true, token, user });
});
export default router;
