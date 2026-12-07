import { COLLECTIONS } from './catalogData';

export async function fetchCollections() {
  return COLLECTIONS;
}

export async function fetchCollectionBySlug(slug) {
  return COLLECTIONS.find((c) => c.slug === slug) || null;
}
