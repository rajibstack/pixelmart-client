const STORAGE_KEY = "pixelmart_compare_ids";
const MAX_COMPARE = 3;

export function getCompareIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw.map(String).slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function setCompareIds(ids = []) {
  const unique = [...new Set(ids.map(String))].slice(0, MAX_COMPARE);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    window.dispatchEvent(
      new CustomEvent("pixelmart:compare-updated", {
        detail: { ids: unique, count: unique.length },
      })
    );
  }
  return unique;
}

export function toggleCompareId(productId) {
  const id = String(productId || "");
  if (!id) return { ids: getCompareIds(), added: false, limitReached: false };

  const current = getCompareIds();
  if (current.includes(id)) {
    const next = current.filter((item) => item !== id);
    return { ids: setCompareIds(next), added: false, limitReached: false };
  }

  if (current.length >= MAX_COMPARE) {
    return { ids: current, added: false, limitReached: true };
  }

  const next = [...current, id];
  return { ids: setCompareIds(next), added: true, limitReached: false };
}

export function clearCompareIds() {
  return setCompareIds([]);
}