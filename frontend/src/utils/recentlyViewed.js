
const STORAGE_KEY = "rentnest_recently_viewed";
const MAX_ITEMS = 6;

export const addRecentlyViewed = (propertyId) => {
  if (!propertyId) return;

  const existing = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  const updated = [
    propertyId,
    ...existing.filter((id) => id !== propertyId),
  ].slice(0, MAX_ITEMS);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    return [];
  }
};
