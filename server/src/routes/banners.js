import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  if (!sql) return res.json([]);
  const rows = await sql`SELECT * FROM banners ORDER BY display_order ASC, id ASC`;
  res.json(rows);
});

router.post('/', requireAdmin, async (req, res) => {
  const { title, subtitle, description, desktop_image, mobile_image, button_text, redirect_url, display_order, active } = req.body;
  const rows = await sql`
    INSERT INTO banners (title, subtitle, description, desktop_image, mobile_image, button_text, redirect_url, display_order, active)
    VALUES (${title}, ${subtitle || ''}, ${description || ''}, ${desktop_image}, ${mobile_image || desktop_image}, ${button_text || 'Explore'}, ${redirect_url || '/shop'}, ${display_order || 1}, ${active ?? true})
    RETURNING *
  `;
  res.status(201).json(rows[0]);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, subtitle, active, display_order } = req.body;
  const rows = await sql`
    UPDATE banners
    SET title = COALESCE(${title}, title),
        subtitle = COALESCE(${subtitle}, subtitle),
        active = COALESCE(${active}, active),
        display_order = COALESCE(${display_order}, display_order)
    WHERE id = ${id}
    RETURNING *
  `;
  res.json(rows[0]);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await sql`DELETE FROM banners WHERE id = ${req.params.id}`;
  res.json({ deleted: true });
});

export default router;
