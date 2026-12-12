import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Eye, Download, Printer, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';
import { formatINR } from '../../services/products';

const ORDER_LIFECYCLE = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export default function AdminOrders() {
  const { orders, updateOrder } = useAdminStore();
  const addToast = useUIStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
      const matchPayment = paymentFilter === 'All' || o.paymentStatus === paymentFilter;
      return matchSearch && matchStatus && matchPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const exportCSV = () => {
    const headers = ['Order ID', 'Customer', 'Phone', 'Date', 'Total', 'Payment', 'Status'];
    const rows = filtered.map((o) => [
      o.id,
      o.customerName,
      o.phone,
      o.date,
      o.totalAmount,
      `${o.paymentMethod} (${o.paymentStatus})`,
      o.orderStatus,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kalakruti-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    addToast('Orders exported to CSV/Excel.');
  };

  const handleCancelOrder = async (order) => {
    const res = await Swal.fire({
      title: `Cancel Order ${order.id}?`,
      text: 'This action will mark the order as Cancelled.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: 'Cancel Order',
    });
    if (res.isConfirmed) {
      updateOrder(order.id, { orderStatus: 'Cancelled' });
      setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: 'Cancelled' } : null));
      addToast(`Order ${order.id} cancelled.`);
    }
  };

  return (
    <>
      <Helmet>
        <title>Orders | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Orders', count: orders.length },
            { label: 'Pending', count: orders.filter((o) => o.orderStatus === 'Pending').length },
            { label: 'Processing', count: orders.filter((o) => o.orderStatus === 'Processing').length },
            { label: 'Shipped', count: orders.filter((o) => o.orderStatus === 'Shipped').length },
            { label: 'Delivered', count: orders.filter((o) => o.orderStatus === 'Delivered').length },
            { label: 'Cancelled', count: orders.filter((o) => o.orderStatus === 'Cancelled').length },
          ].map((c) => (
            <div key={c.label} className="bg-white border border-[#E9E4DF] rounded-xl p-4">
              <p className="text-[11px] font-ui text-[#81766B]">{c.label}</p>
              <p className="font-luxury text-2xl font-semibold mt-1">{c.count}</p>
            </div>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#E9E4DF] rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#81766B] absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order ID, customer, phone, email..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E9E4DF] text-xs focus:outline-none focus:border-[#493326]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E9E4DF] text-xs bg-[#FAF8F5]"
            >
              <option value="All">All Order Status</option>
              {[...ORDER_LIFECYCLE, 'Cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E9E4DF] text-xs bg-[#FAF8F5]"
            >
              <option value="All">All Payment Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              onClick={exportCSV}
              className="px-3.5 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4DF]">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="p-4 font-medium">{o.id}</td>
                    <td className="p-4">{o.customerName}</td>
                    <td className="p-4 text-[#81766B]">{o.phone}</td>
                    <td className="p-4">{o.items.length}</td>
                    <td className="p-4">{o.date}</td>
                    <td className="p-4 font-medium">{formatINR(o.totalAmount)}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E9E4DF]">
                        {o.paymentMethod} · {o.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-[#493326]/10 text-[#493326]">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="px-3 py-1.5 rounded-lg border border-[#E9E4DF] hover:border-[#493326] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Details Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setSelectedOrder(null)} className="fixed inset-0 bg-black/40" />
          <div className="relative z-10 w-full max-w-xl bg-white h-full overflow-y-auto p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E9E4DF] pb-4">
              <div>
                <h2 className="font-luxury text-2xl">Order {selectedOrder.id}</h2>
                <p className="text-xs text-[#81766B]">
                  {selectedOrder.date} · Txn: {selectedOrder.transactionId}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FAF8F5] p-4 rounded-xl border border-[#E9E4DF]">
              <div>
                <p className="text-[#81766B] uppercase font-ui text-[10px]">Customer</p>
                <p className="font-medium mt-1">{selectedOrder.customerName}</p>
                <p>{selectedOrder.customerEmail}</p>
                <p>{selectedOrder.phone}</p>
              </div>
              <div>
                <p className="text-[#81766B] uppercase font-ui text-[10px]">Shipping Address</p>
                <p className="mt-1 leading-relaxed">{selectedOrder.shippingAddress}</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-ui text-xs uppercase text-[#81766B]">Ordered Items</p>
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 border border-[#E9E4DF] rounded-lg">
                  <img src={item.image} alt={item.name} className="w-12 h-16 object-cover rounded" />
                  <div className="flex-1 text-xs">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-[#81766B]">
                      {item.variant || `Size: ${item.size || 'M'} · Colour: ${item.color || 'Default'}`} · Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-medium">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}

              <div className="p-3.5 bg-[#FAF8F5] border border-[#E9E4DF] rounded-lg space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#81766B]">Subtotal</span>
                  <span>{formatINR(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#16A34A]">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#81766B]">Delivery Charges</span>
                  <span>
                    {selectedOrder.deliveryCharge === 0 ? 'Free' : formatINR(selectedOrder.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between font-medium pt-1.5 border-t border-[#E9E4DF]">
                  <span>Final Total</span>
                  <span>{formatINR(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E9E4DF] pt-4 text-xs">
              <label className="block font-ui uppercase text-[#81766B]">
                Update Order Status
              </label>
              <select
                value={selectedOrder.orderStatus}
                onChange={(e) => {
                  const nextStatus = e.target.value;
                  updateOrder(selectedOrder.id, { orderStatus: nextStatus });
                  setSelectedOrder({ ...selectedOrder, orderStatus: nextStatus });
                  addToast(`Order ${selectedOrder.id} updated to ${nextStatus}`);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5]"
              >
                {ORDER_LIFECYCLE.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <input
                  placeholder="Courier Name"
                  value={selectedOrder.courierName}
                  onChange={(e) =>
                    setSelectedOrder({ ...selectedOrder, courierName: e.target.value })
                  }
                  className="px-3 py-2 rounded-lg border border-[#E9E4DF]"
                />
                <input
                  placeholder="Tracking Number"
                  value={selectedOrder.trackingNumber}
                  onChange={(e) =>
                    setSelectedOrder({ ...selectedOrder, trackingNumber: e.target.value })
                  }
                  className="px-3 py-2 rounded-lg border border-[#E9E4DF]"
                />
              </div>

              <button
                onClick={() => {
                  updateOrder(selectedOrder.id, {
                    courierName: selectedOrder.courierName,
                    trackingNumber: selectedOrder.trackingNumber,
                  });
                  addToast('Tracking details saved.');
                }}
                className="w-full py-2.5 rounded-lg bg-[#493326] text-white font-ui uppercase tracking-wider"
              >
                Save Tracking Details
              </button>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-lg border border-[#E9E4DF] inline-flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Invoice
                </button>
                {selectedOrder.orderStatus !== 'Cancelled' && (
                  <button
                    onClick={() => handleCancelOrder(selectedOrder)}
                    className="flex-1 py-2.5 rounded-lg border border-[#DC2626]/40 text-[#DC2626]"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
