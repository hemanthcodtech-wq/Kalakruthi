import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  if (!sql) return res.json([]);
  const rows = await sql`SELECT * FROM categories ORDER BY display_order ASC, id ASC`;
  res.json(rows);
});

router.post('/', requireAdmin, async (req, res) => {
  const { name, slug, description, image, banner_image, display_order, active } = req.body;
  const rows = await sql`
    INSERT INTO categories (name, slug, description, image, banner_image, display_order, active)
    VALUES (${name}, ${slug}, ${description || ''}, ${image || ''}, ${banner_image || ''}, ${display_order || 1}, ${active ?? true})
    RETURNING *
  `;
  res.status(201).json(rows[0]);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, slug, description, image, display_order, active } = req.body;
  const rows = await sql`
    UPDATE categories
    SET name = COALESCE(${name}, name),
        slug = COALESCE(${slug}, slug),
        description = COALESCE(${description}, description),
        image = COALESCE(${image}, image),
        display_order = COALESCE(${display_order}, display_order),
        active = COALESCE(${active}, active)
    WHERE id = ${id}
    RETURNING *
  `;
  res.json(rows[0]);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const cat = await sql`SELECT slug FROM categories WHERE id = ${id}`;
  if (!cat[0]) return res.status(404).json({ error: 'Category not found' });

  const prodCount = await sql`SELECT COUNT(*)::int AS count FROM products WHERE category_slug = ${cat[0].slug}`;
  if (prodCount[0].count > 0) {
    return res.status(400).json({ error: 'Category contains products. Reassign them first.' });
  }

  await sql`DELETE FROM categories WHERE id = ${id}`;
  res.json({ deleted: true });
});

export default router;
