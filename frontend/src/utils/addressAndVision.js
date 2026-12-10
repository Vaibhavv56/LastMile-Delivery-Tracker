export async function fetchMapAddressSuggestions(text, geoapifyKey = "") {
  const query = String(text || "").trim();
  if (query.length < 3) return [];

  const effectiveKey =
    geoapifyKey ||
    import.meta.env.VITE_GEOAPIFY_API_KEY ||
    "";

  if (effectiveKey) {
    try {
      const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
        query
      )}&filter=countrycode:in&limit=6&apiKey=${encodeURIComponent(effectiveKey)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.features) && data.features.length > 0) {
          return data.features.map((f) => ({
            formatted: f.properties.formatted,
            lat: Number(f.properties.lat),
            lon: Number(f.properties.lon),
            city: f.properties.city || f.properties.state_district || "",
            postcode: f.properties.postcode || "",
          }));
        }
      }
    } catch (err) {
      console.warn("Geoapify autocomplete fallback:", err);
    }
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&countrycodes=in&format=json&addressdetails=1&limit=6`;
    const res = await fetch(url, { headers: { "Accept-Language": "en" } });
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows)) {
        return rows.map((r) => ({
          formatted: r.display_name,
          lat: Number(r.lat),
          lon: Number(r.lon),
          city: r.address?.city || r.address?.town || r.address?.suburb || "",
          postcode: r.address?.postcode || "",
        }));
      }
    }
  } catch (err) {
    console.warn("Nominatim autocomplete failed:", err);
  }

  return [];
}
