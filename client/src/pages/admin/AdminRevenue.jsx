import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Download, Printer } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR } from '../../services/products';

export default function AdminRevenue() {
  const { orders } = useAdminStore();
  const addToast = useUIStore((s) => s.addToast);
  const [dateFilter, setDateFilter] = useState('30d');

  const summary = useMemo(() => {
    const paid = orders.filter(
      (o) => o.paymentStatus === 'Paid' && o.orderStatus !== 'Cancelled'
    );
    const totalCollected = paid.reduce(
      (s, o) => s + (o.totalAmount - (o.refundAmount || 0)),
      0
    );
    const pendingAmount = orders
      .filter((o) => o.paymentStatus === 'Pending' && o.orderStatus !== 'Cancelled')
      .reduce((s, o) => s + o.totalAmount, 0);
    const refunded = orders.reduce((s, o) => s + (o.refundAmount || 0), 0);
    const aov = paid.length ? Math.round(totalCollected / paid.length) : 0;

    return {
      totalCollected,
      pendingAmount,
      refunded,
      aov,
      successfulOrders: paid.length,
    };
  }, [orders]);

  const chartData = useMemo(() => {
    const map = {};
    orders
      .filter((o) => o.paymentStatus === 'Paid' && o.orderStatus !== 'Cancelled')
      .forEach((o) => {
        map[o.date] = (map[o.date] || 0) + o.totalAmount;
      });
    return Object.entries(map).map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  const exportCSV = () => {
    const headers = ['Date', 'Order ID', 'Customer', 'Final Amount', 'Payment Method', 'Status', 'Net Collected'];
    const rows = orders.map((o) => [
      o.date,
      o.id,
      o.customerName,
      o.totalAmount,
      o.paymentMethod,
      o.paymentStatus,
      o.paymentStatus === 'Paid' ? o.totalAmount - (o.refundAmount || 0) : 0,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kalakruti-revenue-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    addToast('Revenue report exported.');
  };

  return (
    <>
      <Helmet>
        <title>Revenue Reports | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-[#E9E4DF] bg-white text-xs font-ui"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="month">This month</option>
            <option value="year">This year</option>
          </select>

          <div className="flex gap-2">
            <button
              onClick={exportCSV}
              className="px-4 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download CSV / Excel
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-lg bg-white border border-[#E9E4DF] text-xs font-ui inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Collected Revenue', val: formatINR(summary.totalCollected) },
            { label: 'Pending Payments (COD)', val: formatINR(summary.pendingAmount) },
            { label: 'Refunded Amount', val: formatINR(summary.refunded) },
            { label: 'Average Order Value', val: formatINR(summary.aov) },
            { label: 'Successful Orders', val: summary.successfulOrders },
          ].map((c) => (
            <div key={c.label} className="bg-white border border-[#E9E4DF] rounded-xl p-4">
              <p className="text-[11px] font-ui text-[#81766B]">{c.label}</p>
              <p className="font-luxury text-2xl font-semibold mt-1">{c.val}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E9E4DF] rounded-xl p-5 space-y-4">
          <h2 className="font-luxury text-2xl">Collected Revenue Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9E4DF" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Bar dataKey="revenue" fill="#493326" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Final Amount</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Payment Status</th>
                <th className="p-4">Net Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E4DF]">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-4">{o.date}</td>
                  <td className="p-4 font-medium">{o.id}</td>
                  <td className="p-4">{o.customerName}</td>
                  <td className="p-4">{formatINR(o.totalAmount)}</td>
                  <td className="p-4">{o.paymentMethod}</td>
                  <td className="p-4">{o.paymentStatus}</td>
                  <td className="p-4 font-medium">
                    {o.paymentStatus === 'Paid'
                      ? formatINR(o.totalAmount - (o.refundAmount || 0))
                      : formatINR(0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
