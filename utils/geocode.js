// Free, keyless geocoding through OpenStreetMap's Nominatim service.
// Usage policy: https://operations.osmfoundation.org/policies/nominatim/
// (max ~1 request/second, identify the app with a User-Agent).
const NOMINATIM_URL =
    process.env.GEOCODER_URL || "https://nominatim.openstreetmap.org/search";
const USER_AGENT =
    process.env.GEOCODER_USER_AGENT ||
    "WanderLust/1.0 (+https://github.com/jitendra-t/WanderLust__Web)";

let lastRequest = 0;

async function lookup(query) {
    // Keep to Nominatim's one-request-per-second limit.
    const wait = lastRequest + 1000 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequest = Date.now();

    const url = `${NOMINATIM_URL}?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Geocoder returned ${res.status}`);
    const [hit] = await res.json();
    return hit ? { type: "Point", coordinates: [Number(hit.lon), Number(hit.lat)] } : null;
}

// Returns a GeoJSON Point for "location, country", falling back to the
// country alone, or null when nothing matches or the service is unreachable.
module.exports = async function geocode(location, country) {
    const loc = (location || "").trim();
    const ctry = (country || "").trim();
    const queries = [];
    // "Costa Rica, Costa Rica" confuses Nominatim, so skip the repeat.
    if (loc && ctry && loc.toLowerCase() !== ctry.toLowerCase()) queries.push(`${loc}, ${ctry}`);
    else if (loc) queries.push(loc);
    if (ctry && ctry.toLowerCase() !== loc.toLowerCase()) queries.push(ctry);

    for (const q of queries) {
        try {
            const point = await lookup(q);
            if (point) return point;
        } catch (err) {
            console.error("Geocoding failed:", err.message);
            return null;
        }
    }
    return null;
};
