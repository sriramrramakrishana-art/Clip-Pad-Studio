import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, otp } = req.body || {};
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  const appPassword = process.env.GMAIL_APP_PASSWORD;
  if (!appPassword) {
    return res.status(503).json({ error: 'GMAIL_APP_PASSWORD not configured' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'clippadstudio@gmail.com',
      pass: appPassword,
    },
  });

  await transporter.sendMail({
    from: '"Clip Pad Studio" <clippadstudio@gmail.com>',
    to: email,
    subject: 'Your Clip Pad Studio Login OTP',
    html: `
      <div style="font-family: sans-serif; padding: 20px; max-width: 480px;">
        <h2 style="color: #1A73E8;">Clip Pad Studio</h2>
        <p>Your 6-digit verification OTP is:</p>
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0D111E; margin: 16px 0;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 13px;">Create · Edit · Generate — 100% Free Batch Photo Studio</p>
      </div>
    `,
  });

  return res.status(200).json({ ok: true });
}
