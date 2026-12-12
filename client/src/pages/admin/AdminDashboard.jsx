import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Package,
  FolderTree,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAdminStore } from '../../stores/adminStore';
import { formatINR } from '../../services/products';

const STATUS_COLORS = {
  Pending: '#D97706',
  Confirmed: '#2563EB',
  Processing: '#7C3AED',
  Shipped: '#0891B2',
  Delivered: '#16A34A',
  Cancelled: '#DC2626',
};

export default function AdminDashboard() {
  const { orders, products, categories } = useAdminStore();
  const [range, setRange] = useState('30d');

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid' && o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount - (o.refundAmount || 0)), 0);

    return {
      totalRevenue,
      totalOrders: orders.length,
      todaysOrders: orders.filter((o) => o.date === today).length,
      pendingOrders: orders.filter((o) => o.orderStatus === 'Pending').length,
      confirmedOrders: orders.filter((o) => o.orderStatus === 'Confirmed').length,
      deliveredOrders: orders.filter((o) => o.orderStatus === 'Delivered').length,
      cancelledOrders: orders.filter((o) => o.orderStatus === 'Cancelled').length,
      totalProducts: products.length,
      totalCategories: categories.length,
      outOfStock: products.filter((p) => p.stock <= 0).length,
    };
  }, [orders, products, categories]);

  const revenueChartData = useMemo(() => {
    const byDate = {};
    orders
      .filter((o) => o.paymentStatus === 'Paid' && o.orderStatus !== 'Cancelled')
      .forEach((o) => {
        byDate[o.date] = (byDate[o.date] || 0) + o.totalAmount;
      });
    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  const statusChartData = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const statCards = [
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: "Today's Orders", value: stats.todaysOrders, icon: Clock },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Confirmed Orders', value: stats.confirmedOrders, icon: CheckCircle2 },
    { label: 'Delivered Orders', value: stats.deliveredOrders, icon: Truck },
    { label: 'Cancelled Orders', value: stats.cancelledOrders, icon: XCircle },
    { label: 'Total Products', value: stats.totalProducts, icon: Package },
    { label: 'Total Categories', value: stats.totalCategories, icon: FolderTree },
    { label: 'Out-of-Stock', value: stats.outOfStock, icon: AlertTriangle },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5 hover:bg-[#241B17]"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </Link>
          <Link
            to="/admin/categories"
            className="px-4 py-2 rounded-lg bg-white border border-[#E9E4DF] text-xs font-ui hover:border-[#B8956A]"
          >
            Add Category
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2 rounded-lg bg-white border border-[#E9E4DF] text-xs font-ui hover:border-[#B8956A]"
          >
            View Orders
          </Link>
          <Link
            to="/admin/banners"
            className="px-4 py-2 rounded-lg bg-white border border-[#E9E4DF] text-xs font-ui hover:border-[#B8956A]"
          >
            Add Banner
          </Link>
          <Link
            to="/admin/revenue"
            className="px-4 py-2 rounded-lg bg-white border border-[#E9E4DF] text-xs font-ui hover:border-[#B8956A]"
          >
            View Revenue Report
          </Link>
        </div>

        {/* 10 Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E9E4DF] rounded-xl p-4 shadow-2xs flex items-start justify-between"
              >
                <div>
                  <p className="text-[11px] font-ui text-[#81766B]">{card.label}</p>
                  <p className="font-luxury text-2xl font-semibold text-[#211A16] mt-1">
                    {card.value}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-[#FAF8F5] text-[#B8956A]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#E9E4DF] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-luxury text-2xl">Revenue Overview</h2>
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#E9E4DF] text-xs font-ui bg-[#FAF8F5]"
              >
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="month">This month</option>
                <option value="year">This year</option>
              </select>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E4DF" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#493326"
                    fill="#B8956A"
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E9E4DF] rounded-xl p-5 space-y-4">
            <h2 className="font-luxury text-2xl">Order Status</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {statusChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[entry.name] || '#B8956A'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Orders & Best Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E9E4DF] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-luxury text-2xl">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs font-ui text-[#493326] underline">
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
                  <tr>
                    <th className="py-2.5">Order ID</th>
                    <th className="py-2.5">Customer</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5">Payment</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E4DF]">
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 font-medium">{o.id}</td>
                      <td className="py-3">{o.customerName}</td>
                      <td className="py-3">{formatINR(o.totalAmount)}</td>
                      <td className="py-3">{o.paymentStatus}</td>
                      <td className="py-3">{o.orderStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E9E4DF] rounded-xl p-5 space-y-4">
            <h2 className="font-luxury text-2xl">Best-Selling Products</h2>
            <div className="space-y-3">
              {products.filter((p) => p.isBestSeller).slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center gap-3 pb-3 border-b border-[#E9E4DF] last:border-0">
                  <img src={p.images[0]} alt={p.name} className="w-11 h-14 object-cover rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{p.name}</p>
                    <p className="text-[11px] text-[#81766B]">Stock: {p.stock}</p>
                  </div>
                  <span className="text-xs font-medium">{formatINR(p.price)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
