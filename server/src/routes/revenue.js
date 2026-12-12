import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (req, res) => {
  if (!sql) return res.json({ totalCollected: 0, pendingAmount: 0, refunded: 0 });
  const rows = await sql`
    SELECT
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' AND order_status != 'Cancelled' THEN total_amount - refund_amount ELSE 0 END), 0)::int AS total_collected,
      COALESCE(SUM(CASE WHEN payment_status = 'Pending' AND order_status != 'Cancelled' THEN total_amount ELSE 0 END), 0)::int AS pending_amount,
      COALESCE(SUM(refund_amount), 0)::int AS refunded
    FROM orders
  `;
  res.json(rows[0]);
});

export default router;
