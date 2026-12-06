const STORAGE_KEY = "rentnest-compare";

export function getCompareIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return Array.isArray(ids) ? ids.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function toggleCompareId(id) {
  const current = getCompareIds();
  const exists = current.includes(id);

  if (exists) {
    const next = current.filter((item) => item !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  if (current.length >= 3) {
    throw new Error("You can compare up to 3 properties.");
  }

  const next = [...current, id];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}
