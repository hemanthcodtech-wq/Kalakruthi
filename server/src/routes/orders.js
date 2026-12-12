import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (req, res) => {
  if (!sql) return res.json([]);
  const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  res.json(rows);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { order_status, courier_name, tracking_number, tracking_url, notes } = req.body;
  const rows = await sql`
    UPDATE orders
    SET order_status = COALESCE(${order_status}, order_status),
        courier_name = COALESCE(${courier_name}, courier_name),
        tracking_number = COALESCE(${tracking_number}, tracking_number),
        tracking_url = COALESCE(${tracking_url}, tracking_url),
        notes = COALESCE(${notes}, notes)
    WHERE id = ${id}
    RETURNING *
  `;
  res.json(rows[0]);
});

export default router;
