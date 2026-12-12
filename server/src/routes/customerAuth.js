import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sql } from '../db.js';
import { sendOtpEmail } from '../services/mailer.js';

const router = Router();
const memoryOtps = new Map();

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

router.post('/send-otp', async (req, res) => {
  const { name, email, phone, password, confirmPassword } = req.body || {};
  if (!name || !email || !phone || !password || !confirmPassword) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  try {
    if (sql) {
      try {
        await sql`DELETE FROM otp_verifications WHERE email = ${email}`;
        await sql`
          INSERT INTO otp_verifications (email, otp, expires_at)
          VALUES (${email}, ${otp}, ${expiresAt.toISOString()})
        `;
      } catch (dbErr) {
        console.warn('Neon DB unavailable, using in-memory OTP store:', dbErr.message);
        memoryOtps.set(email, { otp, expiresAt });
      }
    } else {
      memoryOtps.set(email, { otp, expiresAt });
    }

    try {
      await sendOtpEmail(email, otp, name);
    } catch (mailErr) {
      console.warn('SMTP send failed, logging OTP for testing:', otp, mailErr.message);
    }

    res.json({ sent: true, message: 'Verification OTP sent to your email.' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to send OTP.' });
  }
});

router.post('/verify-otp', async (req, res) => {
  const { name, email, phone, password, confirmPassword, otp } = req.body || {};
  if (!name || !email || !phone || !password || !otp) {
    return res.status(400).json({ error: 'All fields and OTP are required.' });
  }
  if (confirmPassword && password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  try {
    let validOtp = false;
    const memRecord = memoryOtps.get(email);
    if (memRecord && memRecord.otp === otp && memRecord.expiresAt > new Date()) {
      validOtp = true;
      memoryOtps.delete(email);
    } else if (sql) {
      try {
        const rows = await sql`
          SELECT * FROM otp_verifications
          WHERE email = ${email} AND otp = ${otp} AND expires_at > NOW()
          ORDER BY id DESC LIMIT 1
        `;
        validOtp = rows.length > 0;
        if (validOtp) {
          await sql`DELETE FROM otp_verifications WHERE email = ${email}`;
        }
      } catch (dbErr) {
        console.warn('Neon DB OTP check failed:', dbErr.message);
      }
    }

    if (!validOtp) {
      return res.status(400).json({ error: 'Invalid or expired OTP.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let customer = { id: Date.now(), name, email, phone };

    if (sql) {
      const inserted = await sql`
        INSERT INTO customers (name, email, phone, password_hash, verified)
        VALUES (${name}, ${email}, ${phone}, ${passwordHash}, TRUE)
        ON CONFLICT (email) DO UPDATE
        SET name = EXCLUDED.name, phone = EXCLUDED.phone, password_hash = EXCLUDED.password_hash
        RETURNING id, name, email, phone
      `;
      customer = inserted[0];
    }

    const token = jwt.sign(
      { id: customer.id, email: customer.email, role: 'customer' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );

    res.status(201).json({ token, customer });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Verification failed.' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    if (!sql) {
      return res.status(503).json({ error: 'Database not configured.' });
    }

    const rows = await sql`SELECT * FROM customers WHERE email = ${email} LIMIT 1`;
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: 'customer' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );

    res.json({
      token,
      customer: { id: user.id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

export default router;
