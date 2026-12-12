import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  if (!sql) return res.json([]);
  const rows = await sql`SELECT * FROM products ORDER BY id DESC`;
  res.json(rows);
});

router.post('/', requireAdmin, async (req, res) => {
  const {
    sku,
    name,
    slug,
    category_slug,
    original_price,
    price,
    stock,
    fabric,
    occasion,
    pattern,
    sleeve_type,
    neckline,
    care,
    description,
    images,
    sizes,
    colors,
    active,
    is_new_arrival,
    is_best_seller,
  } = req.body;
  if (original_price && Number(price) > Number(original_price)) {
    return res.status(400).json({ error: 'Selling price cannot exceed original price.' });
  }
  const rows = await sql`
    INSERT INTO products (
      sku, name, slug, category_slug, original_price, price, stock,
      fabric, occasion, pattern, sleeve_type, neckline, care, description,
      images, sizes, colors, active, is_new_arrival, is_best_seller
    )
    VALUES (
      ${sku}, ${name}, ${slug}, ${category_slug}, ${original_price || null},
      ${Number(price)}, ${Math.max(0, Number(stock || 0))}, ${fabric || ''},
      ${occasion || ''}, ${pattern || ''}, ${sleeve_type || ''}, ${neckline || ''}, ${care || ''},
      ${description || ''},
      ${JSON.stringify(images || [])}::jsonb,
      ${JSON.stringify(sizes || ['S', 'M', 'L', 'XL'])}::jsonb,
      ${JSON.stringify(colors || [])}::jsonb,
      ${active ?? true}, ${Boolean(is_new_arrival)}, ${Boolean(is_best_seller)}
    )
    RETURNING *
  `;
  res.status(201).json(rows[0]);
});

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const {
    name,
    price,
    original_price,
    stock,
    active,
    description,
    fabric,
    occasion,
    pattern,
    sleeve_type,
    neckline,
    care,
    images,
    sizes,
    colors,
    is_new_arrival,
    is_best_seller,
  } = req.body;
  const rows = await sql`
    UPDATE products
    SET name = COALESCE(${name}, name),
        price = COALESCE(${price}, price),
        original_price = COALESCE(${original_price}, original_price),
        stock = COALESCE(${stock}, stock),
        active = COALESCE(${active}, active),
        description = COALESCE(${description}, description),
        fabric = COALESCE(${fabric}, fabric),
        occasion = COALESCE(${occasion}, occasion),
        pattern = COALESCE(${pattern}, pattern),
        sleeve_type = COALESCE(${sleeve_type}, sleeve_type),
        neckline = COALESCE(${neckline}, neckline),
        care = COALESCE(${care}, care),
        images = COALESCE(${images ? JSON.stringify(images) : null}::jsonb, images),
        sizes = COALESCE(${sizes ? JSON.stringify(sizes) : null}::jsonb, sizes),
        colors = COALESCE(${colors ? JSON.stringify(colors) : null}::jsonb, colors),
        is_new_arrival = COALESCE(${is_new_arrival}, is_new_arrival),
        is_best_seller = COALESCE(${is_best_seller}, is_best_seller)
    WHERE id = ${id}
    RETURNING *
  `;
  res.json(rows[0]);
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await sql`DELETE FROM products WHERE id = ${req.params.id}`;
  res.json({ deleted: true });
});

export default router;
