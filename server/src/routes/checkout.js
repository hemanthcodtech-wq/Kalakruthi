import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { sql } from '../db.js';

const router = Router();

function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

async function computeOrderTotals(items, couponCode) {
  const subtotal = items.reduce((s, i) => s + Number(i.price) * Number(i.quantity), 0);
  let discount = 0;

  if (couponCode && sql) {
    const rows = await sql`
      SELECT * FROM coupons WHERE code = ${couponCode.toUpperCase().trim()} AND active = TRUE LIMIT 1
    `;
    const c = rows[0];
    if (c && subtotal >= (c.min_order_amount || 0)) {
      discount = Math.round((subtotal * c.discount_percent) / 100);
      if (c.max_discount && discount > c.max_discount) discount = c.max_discount;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryCharge = afterDiscount >= 1500 ? 0 : 99;
  const totalAmount = afterDiscount + deliveryCharge;
  return { subtotal, discount, deliveryCharge, totalAmount };
}

router.post('/create-razorpay-order', async (req, res) => {
  const { items, couponCode } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart items are required.' });
  }

  const rzp = getRazorpayInstance();
  if (!rzp || process.env.RAZORPAY_KEY_ID === 'rzp_test_your_key_id') {
    return res.status(503).json({ error: 'Razorpay credentials are not configured in server/.env.' });
  }

  try {
    const { totalAmount } = await computeOrderTotals(items, couponCode);
    const order = await rzp.orders.create({
      amount: totalAmount * 100, // paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });
    res.json({
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create Razorpay order.' });
  }
});

router.post('/verify-razorpay', async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    customerName,
    customerEmail,
    phone,
    shippingAddress,
    items,
    couponCode,
  } = req.body || {};

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid Razorpay payment signature.' });
  }

  const { subtotal, discount, deliveryCharge, totalAmount } = await computeOrderTotals(items, couponCode);
  const orderId = `KK-${Date.now().toString().slice(-6)}`;

  try {
    if (sql) {
      await sql`
        INSERT INTO orders (
          id, customer_name, customer_email, phone, shipping_address,
          items, subtotal, discount, delivery_charge, tax, total_amount,
          payment_method, payment_status, transaction_id, order_status, timeline
        )
        VALUES (
          ${orderId}, ${customerName}, ${customerEmail}, ${phone}, ${shippingAddress},
          ${JSON.stringify(items)}::jsonb, ${subtotal}, ${discount}, ${deliveryCharge}, 0, ${totalAmount},
          'Razorpay', 'Paid', ${razorpay_payment_id}, 'Confirmed',
          ${JSON.stringify([{ status: 'Confirmed', time: new Date().toLocaleString('en-IN') }])}::jsonb
        )
      `;
    }
    res.status(201).json({ orderId, totalAmount, paymentStatus: 'Paid' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/place-order', async (req, res) => {
  const {
    customerName,
    customerEmail,
    phone,
    shippingAddress,
    items,
    couponCode,
    paymentMethod,
  } = req.body || {};

  if (!customerName || !customerEmail || !phone || !shippingAddress || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer details, shipping address, and items are required.' });
  }

  const { subtotal, discount, deliveryCharge, totalAmount } = await computeOrderTotals(items, couponCode);
  const orderId = `KK-${Date.now().toString().slice(-6)}`;

  try {
    if (sql) {
      await sql`
        INSERT INTO orders (
          id, customer_name, customer_email, phone, shipping_address,
          items, subtotal, discount, delivery_charge, tax, total_amount,
          payment_method, payment_status, transaction_id, order_status, timeline
        )
        VALUES (
          ${orderId}, ${customerName}, ${customerEmail}, ${phone}, ${shippingAddress},
          ${JSON.stringify(items)}::jsonb, ${subtotal}, ${discount}, ${deliveryCharge}, 0, ${totalAmount},
          ${paymentMethod || 'COD'}, 'Pending', ${`COD-${orderId}`}, 'Pending',
          ${JSON.stringify([{ status: 'Pending', time: new Date().toLocaleString('en-IN') }])}::jsonb
        )
      `;
    }
    res.status(201).json({ orderId, subtotal, discount, deliveryCharge, totalAmount, orderStatus: 'Pending' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to place order.' });
  }
});

export default router;
