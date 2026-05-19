const cache = new Map<string, { lat: number; lng: number }>();

export async function geocodeLocation(
  city: string,
  state: string
): Promise<{ lat: number; lng: number } | null> {
  const c = city.trim();
  const s = state.trim();
  if (!c || c === "TBD" || !s || s === "TBD") return null;

  const key = `${c}|${s}`.toLowerCase();
  const hit = cache.get(key);
  if (hit) return hit;

  try {
    const q = `${c}, ${s}, United States`;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "ConcertCostTracker/1.0 (student project)",
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { lat: string; lon: string }[];
    if (!data.length) return null;
    const coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    if (!Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) return null;
    cache.set(key, coords);
    return coords;
  } catch {
    return null;
  }
}
