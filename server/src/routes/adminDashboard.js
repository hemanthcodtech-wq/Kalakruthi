import { Router } from 'express';
import { sql } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (req, res) => {
  if (!sql) {
    return res.json({
      stats: {
        totalRevenue: 0,
        totalOrders: 0,
        todaysOrders: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        totalProducts: 0,
        totalCategories: 0,
        outOfStock: 0,
      },
      recentOrders: [],
    });
  }

  try {
    const [orderStats] = await sql`
      SELECT
        COUNT(*)::int AS total_orders,
        COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE)::int AS todays_orders,
        COUNT(*) FILTER (WHERE order_status = 'Pending')::int AS pending_orders,
        COUNT(*) FILTER (WHERE order_status = 'Confirmed')::int AS confirmed_orders,
        COUNT(*) FILTER (WHERE order_status = 'Delivered')::int AS delivered_orders,
        COUNT(*) FILTER (WHERE order_status = 'Cancelled')::int AS cancelled_orders,
        COALESCE(SUM(CASE WHEN payment_status = 'Paid' AND order_status != 'Cancelled' THEN total_amount - refund_amount ELSE 0 END), 0)::int AS total_revenue
      FROM orders
    `;

    const [prodStats] = await sql`
      SELECT
        COUNT(*)::int AS total_products,
        COUNT(*) FILTER (WHERE stock <= 0)::int AS out_of_stock
      FROM products
    `;

    const [catStats] = await sql`
      SELECT COUNT(*)::int AS total_categories FROM categories
    `;

    const recentOrders = await sql`
      SELECT * FROM orders ORDER BY created_at DESC LIMIT 5
    `;

    res.json({
      stats: {
        totalRevenue: orderStats.total_revenue,
        totalOrders: orderStats.total_orders,
        todaysOrders: orderStats.todays_orders,
        pendingOrders: orderStats.pending_orders,
        confirmedOrders: orderStats.confirmed_orders,
        deliveredOrders: orderStats.delivered_orders,
        cancelledOrders: orderStats.cancelled_orders,
        totalProducts: prodStats.total_products,
        totalCategories: catStats.total_categories,
        outOfStock: prodStats.out_of_stock,
      },
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
