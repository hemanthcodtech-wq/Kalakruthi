import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit2, Trash2, Search, LayoutGrid, List, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';

export default function AdminCategories() {
  const { categories, products, adminToken, addCategory, updateCategory, deleteCategory } =
    useAdminStore();
  const addToast = useUIStore((s) => s.addToast);
  const [uploading, setUploading] = useState(false);

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiBase}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setForm((prev) => ({ ...prev, image: data.url }));
      addToast('Media uploaded to Cloudinary.');
    } catch (err) {
      addToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const [view, setView] = useState('table');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    displayOrder: 1,
    active: true,
  });

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      image: '',
      displayOrder: categories.length + 1,
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      displayOrder: cat.displayOrder,
      active: cat.active,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const slug =
      form.slug ||
      form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (editing) {
      updateCategory(editing.id, { ...form, slug });
      addToast('Category updated.');
    } else {
      addCategory({ ...form, slug });
      addToast('Category created.');
    }
    setModalOpen(false);
  };

  const handleDelete = async (cat) => {
    const count = products.filter((p) => p.collection === cat.slug).length;
    if (count > 0) {
      await Swal.fire({
        title: 'Cannot Delete Category',
        text: `This category contains ${count} product(s). Please reassign them first.`,
        icon: 'error',
        confirmButtonColor: '#493326',
      });
      return;
    }

    const res = await Swal.fire({
      title: `Delete "${cat.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: 'Delete',
    });
    if (res.isConfirmed) {
      deleteCategory(cat.id);
      addToast('Category deleted.');
    }
  };

  return (
    <>
      <Helmet>
        <title>Categories | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <div className="bg-white border border-[#E9E4DF] rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#81766B] absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E9E4DF] text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('table')}
              className={`p-2 rounded-lg border ${view === 'table' ? 'bg-[#493326] text-white' : 'border-[#E9E4DF]'}`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg border ${view === 'grid' ? 'bg-[#493326] text-white' : 'border-[#E9E4DF]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={openAdd}
              className="px-4 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Category
            </button>
          </div>
        </div>

        {view === 'table' ? (
          <div className="bg-white border border-[#E9E4DF] rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-[#E9E4DF] text-[#81766B] font-ui uppercase">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Products</th>
                  <th className="p-4">Order</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E4DF]">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 flex items-center gap-3">
                      <img src={c.image} alt={c.name} className="w-10 h-10 rounded object-cover" />
                      <span className="font-medium">{c.name}</span>
                    </td>
                    <td className="p-4 text-[#81766B]">{c.slug}</td>
                    <td className="p-4">
                      {products.filter((p) => p.collection === c.slug).length}
                    </td>
                    <td className="p-4">{c.displayOrder}</td>
                    <td className="p-4">
                      <button
                        onClick={() => updateCategory(c.id, { active: !c.active })}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                          c.active ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-[#81766B]/15 text-[#81766B]'
                        }`}
                      >
                        {c.active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => openEdit(c)} className="p-1.5 text-[#493326]">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(c)} className="p-1.5 text-[#DC2626]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
              <div key={c.id} className="bg-white border border-[#E9E4DF] rounded-xl overflow-hidden">
                <img src={c.image} alt={c.name} className="w-full h-44 object-cover" />
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-luxury text-xl">{c.name}</h3>
                    <p className="text-xs text-[#81766B]">{c.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(c)} className="p-1.5 text-[#493326]">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(c)} className="p-1.5 text-[#DC2626]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E9E4DF] pb-3">
              <h2 className="font-luxury text-2xl">
                {editing ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              placeholder="Category Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <input
              placeholder="Slug (auto-generated if blank)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <input
              placeholder="Thumbnail Image / Video URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <label className="block text-xs text-[#81766B] cursor-pointer">
              <span className="inline-block px-3 py-1.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium">
                {uploading ? 'Uploading...' : 'Upload Image / Video (Cloudinary)'}
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleMediaUpload}
                className="hidden"
              />
            </label>
            <textarea
              rows={3}
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-wider"
            >
              Save Category
            </button>
          </form>
        </div>
      )}
    </>
  );
}
