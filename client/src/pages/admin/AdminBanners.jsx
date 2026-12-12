import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { useAdminStore } from '../../stores/adminStore';
import { useUIStore } from '../../stores/uiStore';

export default function AdminBanners() {
  const { banners, adminToken, addBanner, updateBanner, deleteBanner, reorderBanners } =
    useAdminStore();
  const addToast = useUIStore((s) => s.addToast);
  const [uploading, setUploading] = useState(false);

  const handleBannerUpload = async (e) => {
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
      setForm((prev) => ({ ...prev, desktopImage: data.url, mobileImage: data.url }));
      addToast('Banner image uploaded to Cloudinary.');
    } catch (err) {
      addToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    desktopImage: '',
    mobileImage: '',
    buttonText: 'Explore Collection',
    redirectUrl: '/shop',
    alignment: 'left',
    displayOrder: 1,
    active: true,
    startDate: '',
    endDate: '',
  });

  const openAdd = () => {
    setEditing(null);
    setForm({
      title: '',
      subtitle: '',
      description: '',
      desktopImage: '',
      mobileImage: '',
      buttonText: 'Explore Collection',
      redirectUrl: '/shop',
      alignment: 'left',
      displayOrder: banners.length + 1,
      active: true,
      startDate: '',
      endDate: '',
    });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({ ...b });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editing) {
      updateBanner(editing.id, form);
      addToast('Banner updated.');
    } else {
      addBanner(form);
      addToast('Banner added.');
    }
    setModalOpen(false);
  };

  const moveBanner = (idx, dir) => {
    const next = [...banners];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    reorderBanners(next.map((b, i) => ({ ...b, displayOrder: i + 1 })));
  };

  const handleDelete = async (b) => {
    const res = await Swal.fire({
      title: `Delete "${b.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      confirmButtonText: 'Delete',
    });
    if (res.isConfirmed) {
      deleteBanner(b.id);
      addToast('Banner deleted.');
    }
  };

  return (
    <>
      <Helmet>
        <title>Home Page Banners | Kalakruti Admin</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white border border-[#E9E4DF] rounded-xl p-4">
          <p className="text-xs text-[#81766B]">
            Recommended: Desktop 1920×800px · Mobile 768×1000px
          </p>
          <button
            onClick={openAdd}
            className="px-4 py-2 rounded-lg bg-[#493326] text-white text-xs font-ui inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Banner
          </button>
        </div>

        <div className="space-y-4">
          {banners.length === 0 ? (
            <div className="bg-white border border-[#E9E4DF] rounded-xl p-12 text-center space-y-3">
              <p className="font-luxury text-2xl text-[#211A16]">No banners added yet</p>
              <p className="text-xs text-[#81766B]">
                Click &ldquo;+ Add Banner&rdquo; to upload and publish your first homepage hero banner.
              </p>
            </div>
          ) : (
            banners.map((b, idx) => (
            <div
              key={b.id}
              className="bg-white border border-[#E9E4DF] rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center"
            >
              <img
                src={b.desktopImage}
                alt={b.title}
                className="w-full md:w-48 h-28 object-cover rounded-lg bg-[#FAF8F5]"
              />
              <div className="flex-1 space-y-1">
                <p className="text-[10px] font-ui uppercase text-[#B8956A]">{b.subtitle}</p>
                <h3 className="font-luxury text-2xl">{b.title}</h3>
                <p className="text-xs text-[#81766B] line-clamp-1">{b.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateBanner(b.id, { active: !b.active })}
                  className={`px-3 py-1 rounded-full text-[10px] font-medium ${
                    b.active ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-[#81766B]/15 text-[#81766B]'
                  }`}
                >
                  {b.active ? 'Active' : 'Inactive'}
                </button>
                <button onClick={() => moveBanner(idx, -1)} className="p-1.5 border border-[#E9E4DF] rounded">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => moveBanner(idx, 1)} className="p-1.5 border border-[#E9E4DF] rounded">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => openEdit(b)} className="p-1.5 text-[#493326]">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(b)} className="p-1.5 text-[#DC2626]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E9E4DF] pb-3">
              <h2 className="font-luxury text-2xl">
                {editing ? 'Edit Banner' : 'Add Banner'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              placeholder="Banner Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <input
              placeholder="Subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <input
              placeholder="Desktop Image URL"
              value={form.desktopImage}
              onChange={(e) => setForm({ ...form, desktopImage: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <label className="block text-xs text-[#81766B] cursor-pointer">
              <span className="inline-block px-3 py-1.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium">
                {uploading ? 'Uploading...' : 'Upload Banner Image (Cloudinary)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                className="hidden"
              />
            </label>
            <input
              placeholder="Mobile Image URL (768×1000px)"
              value={form.mobileImage}
              onChange={(e) => setForm({ ...form, mobileImage: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
            />
            <label className="block text-xs text-[#81766B] cursor-pointer">
              <span className="inline-block px-3 py-1.5 rounded-lg border border-[#E9E4DF] bg-[#FAF8F5] text-[#493326] font-medium">
                {uploading ? 'Uploading...' : 'Upload Mobile Image (Cloudinary)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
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
                    setForm((prev) => ({ ...prev, mobileImage: data.url }));
                    addToast('Mobile banner image uploaded.');
                  } catch (err) {
                    addToast(err.message || 'Upload failed.', 'error');
                  } finally {
                    setUploading(false);
                  }
                }}
                className="hidden"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Button Text"
                value={form.buttonText}
                onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
              />
              <input
                placeholder="Redirect URL"
                value={form.redirectUrl}
                onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })}
                className="px-3.5 py-2.5 rounded-lg border border-[#E9E4DF] text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#493326] text-white font-ui text-xs uppercase tracking-wider"
            >
              Save Banner
            </button>
          </form>
        </div>
      )}
    </>
  );
}
