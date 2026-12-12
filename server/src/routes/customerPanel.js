import { Router } from 'express';
import { sql } from '../db.js';
import { requireCustomer } from '../middleware/customerAuth.js';

const router = Router();

// Customer Dashboard summary
router.get('/dashboard', requireCustomer, async (req, res) => {
  if (!sql) return res.json({ orderCount: 0, addressCount: 0 });
  try {
    const orders = await sql`
      SELECT COUNT(*)::int AS count FROM orders WHERE customer_email = ${req.customer.email}
    `;
    const addresses = await sql`
      SELECT COUNT(*)::int AS count FROM customer_addresses WHERE customer_id = ${req.customer.id}
    `;
    res.json({
      orderCount: orders[0]?.count || 0,
      addressCount: addresses[0]?.count || 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// My Orders
router.get('/orders', requireCustomer, async (req, res) => {
  if (!sql) return res.json([]);
  try {
    const rows = await sql`
      SELECT * FROM orders WHERE customer_email = ${req.customer.email} ORDER BY created_at DESC
    `;
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Single Order Details
router.get('/orders/:id', requireCustomer, async (req, res) => {
  if (!sql) return res.status(404).json({ error: 'Order not found' });
  try {
    const rows = await sql`
      SELECT * FROM orders WHERE id = ${req.params.id} AND customer_email = ${req.customer.email} LIMIT 1
    `;
    if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Track Order by Order ID
router.get('/track/:orderId', async (req, res) => {
  if (!sql) return res.status(404).json({ error: 'Order not found' });
  try {
    const rows = await sql`
      SELECT id, order_status, courier_name, tracking_number, tracking_url, timeline, created_at
      FROM orders WHERE id = ${req.params.orderId} LIMIT 1
    `;
    if (!rows[0]) return res.status(404).json({ error: 'Order not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Saved Addresses CRUD
router.get('/addresses', requireCustomer, async (req, res) => {
  if (!sql) return res.json([]);
  try {
    const rows = await sql`
      SELECT * FROM customer_addresses WHERE customer_id = ${req.customer.id} ORDER BY is_default DESC, id DESC
    `;
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/addresses', requireCustomer, async (req, res) => {
  const { label, full_name, phone, address_line, city, state, pincode, is_default } = req.body || {};
  if (!full_name || !phone || !address_line || !city || !state || !pincode) {
    return res.status(400).json({ error: 'All address fields are required.' });
  }
  try {
    const rows = await sql`
      INSERT INTO customer_addresses (customer_id, label, full_name, phone, address_line, city, state, pincode, is_default)
      VALUES (${req.customer.id}, ${label || 'Home'}, ${full_name}, ${phone}, ${address_line}, ${city}, ${state}, ${pincode}, ${Boolean(is_default)})
      RETURNING *
    `;
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/addresses/:id', requireCustomer, async (req, res) => {
  try {
    await sql`
      DELETE FROM customer_addresses WHERE id = ${req.params.id} AND customer_id = ${req.customer.id}
    `;
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
