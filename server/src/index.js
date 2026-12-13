import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import adminDashboardRoutes from './routes/adminDashboard.js';
import customerAuthRoutes from './routes/customerAuth.js';
import customerPanelRoutes from './routes/customerPanel.js';
import categoryRoutes from './routes/categories.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import bannerRoutes from './routes/banners.js';
import revenueRoutes from './routes/revenue.js';
import uploadRoutes from './routes/upload.js';
import couponRoutes from './routes/coupons.js';
import checkoutRoutes from './routes/checkout.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (
  process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174,https://kalakruthi.vercel.app'
)
  .split(',')
  .map((o) => o.trim());

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);
app.options('*', cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'kalakruti-server' });
});

app.use('/api/admin/auth', authRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/auth', customerAuthRoutes);
app.use('/api/customer', customerPanelRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/admin/revenue', revenueRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/checkout', checkoutRoutes);

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Kalakruti server running on port ${PORT}`);
  });
}

export default app;
