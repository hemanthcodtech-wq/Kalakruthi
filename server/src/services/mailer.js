import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOtpEmail(to, otp, name = 'Customer') {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('SMTP credentials not configured. OTP:', otp);
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"Kalakruti" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Your Kalakruti Account Verification OTP',
    html: `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; padding: 32px; background: #FFFBF4; border: 1px solid #C5A46D; color: #241A17;">
        <h1 style="color: #641C34; margin-bottom: 8px; letter-spacing: 2px;">KALAKRUTI</h1>
        <p style="font-style: italic; color: #C5A46D; margin-top: 0;">Tradition, Reimagined.</p>
        <p>Dear ${name},</p>
        <p>Use the verification code below to complete your Kalakruti account creation:</p>
        <div style="margin: 24px 0; padding: 16px; background: #641C34; color: #FFFBF4; text-align: center; font-size: 28px; letter-spacing: 8px; font-weight: bold;">
          ${otp}
        </div>
        <p style="font-size: 12px; color: #81766B;">This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
}
