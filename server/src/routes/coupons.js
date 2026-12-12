import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (req, res) => {
  if (!sql) return res.json([]);
  const rows = await sql`SELECT * FROM coupons ORDER BY id DESC`;
  res.json(rows);
});

router.post('/', requireAdmin, async (req, res) => {
  const { code, discount_percent, min_order_amount, max_discount, active, expires_at } = req.body || {};
  if (!code || !discount_percent) {
    return res.status(400).json({ error: 'Code and discount percent are required.' });
  }
  try {
    const rows = await sql`
      INSERT INTO coupons (code, discount_percent, min_order_amount, max_discount, active, expires_at)
      VALUES (${code.toUpperCase().trim()}, ${Number(discount_percent)}, ${Number(min_order_amount || 0)}, ${max_discount ? Number(max_discount) : null}, ${active ?? true}, ${expires_at || null})
      RETURNING *
    `;
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { active } = req.body || {};
  const rows = await sql`
    UPDATE coupons SET active = COALESCE(${active}, active) WHERE id = ${req.params.id} RETURNING *
  `;
  res.json(rows[0]);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await sql`DELETE FROM coupons WHERE id = ${req.params.id}`;
  res.json({ deleted: true });
});

router.post('/validate', async (req, res) => {
  const { code, subtotal } = req.body || {};
  if (!code) return res.status(400).json({ error: 'Coupon code is required.' });
  if (!sql) return res.status(404).json({ error: 'Invalid coupon code.' });

  const rows = await sql`
    SELECT * FROM coupons WHERE code = ${code.toUpperCase().trim()} AND active = TRUE LIMIT 1
  `;
  const coupon = rows[0];
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }
  if (Number(subtotal || 0) < (coupon.min_order_amount || 0)) {
    return res.status(400).json({
      error: `Minimum order of ₹${coupon.min_order_amount} required for this coupon.`,
    });
  }

  let discount = Math.round((Number(subtotal || 0) * coupon.discount_percent) / 100);
  if (coupon.max_discount && discount > coupon.max_discount) {
    discount = coupon.max_discount;
  }

  res.json({
    valid: true,
    code: coupon.code,
    discountPercent: coupon.discount_percent,
    discount,
  });
});

export default router;
