import { COLLECTIONS } from './catalogData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function fetchCollections() {
  try {
    const res = await fetch(`${API_BASE}/api/categories`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data
          .filter((c) => c.active !== false)
          .map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            subtitle: c.description || '',
            description: c.description || '',
            image: c.image || COLLECTIONS[0]?.image,
          }));
      }
    }
  } catch {
    // Fallback to catalogData if backend is offline
  }
  return COLLECTIONS;
}

export async function fetchCollectionBySlug(slug) {
  const all = await fetchCollections();
  return all.find((c) => c.slug === slug) || null;
}
