import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Trash2, Ticket } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminCoupons() {
  const adminToken = useAdminStore((s) => s.adminToken);
  const addToast = useUIStore((s) => s.addToast);

  const [coupons, setCoupons] = useState([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discount_percent: 10,
    min_order_amount: 0,
    max_discount: '',
    expires_at: '',
  });

  const loadCoupons = async () => {
    if (!adminToken) return;
    const res = await fetch(`${API_BASE}/api/coupons`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) setCoupons(await res.json());
  };

  useEffect(() => {
    loadCoupons();
  }, [adminToken]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch(`${API_BASE}/api/coupons`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || 'Failed to create coupon', 'error');
        return;
      }
      setCoupons([data, ...coupons]);
      setForm({ code: '', discount_percent: 10, min_order_amount: 0, max_discount: '', expires_at: '' });
      addToast(`Coupon ${data.code} created.`);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (c) => {
    const res = await fetch(`${API_BASE}/api/coupons/${c.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ active: !c.active }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCoupons(coupons.map((x) => (x.id === c.id ? updated : x)));
    }
  };

  const handleDelete = async (c) => {
    const res = await Swal.fire({
      title: `Delete coupon "${c.code}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: 'Delete',
    });
    if (res.isConfirmed) {
      await fetch(`${API_BASE}/api/coupons/${c.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      setCoupons(coupons.filter((x) => x.id !== c.id));
      addToast('Coupon deleted.');
    }
  };

  return (
    <>
      <Helmet>
        <title>Coupons | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <form onSubmit={handleCreate} className="bg-white border border-[#E9E4DF] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E9E4DF] pb-3">
            <Ticket className="w-5 h-5 text-[#B8956A]" />
            <h2 className="font-luxury text-2xl">Create Coupon</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <input
              required
              placeholder="Coupon Code (e.g. FESTIVE15)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
            />
            <input
              required
              type="number"
              min="1"
              max="90"
              placeholder="Discount %"
              value={form.discount_percent}
              onChange={(e) => setForm({ ...form, discount_percent: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
            />
            <input
              type="number"
              min="0"
              placeholder="Min Order (₹)"
              value={form.min_order_amount}
              onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
            />
            <input
              type="number"
              min="0"
              placeholder="Max Discount (₹)"
              value={form.max_discount}
              onChange={(e) => setForm({ ...form, max_discount: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
            />
            <input
              type="date"
              value={form.expires_at}
              onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
              className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF]"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="px-5 py-2.5 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-wider inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" /> {creating ? 'Creating...' : 'Create Coupon'}
          </button>
        </form>

        <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min Order</th>
                <th className="p-4">Max Discount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E4DF]">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-semibold text-[#493326]">{c.code}</td>
                  <td className="p-4">{c.discount_percent}% OFF</td>
                  <td className="p-4">₹{c.min_order_amount || 0}</td>
                  <td className="p-4">{c.max_discount ? `₹${c.max_discount}` : 'No limit'}</td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleActive(c)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                        c.active ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-[#81766B]/15 text-[#81766B]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(c)} className="p-1.5 text-[#DC2626]">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
