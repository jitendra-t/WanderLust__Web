// Leaflet + OpenStreetMap tiles: no API key needed.
// `coordinates` is [longitude, latitude] (GeoJSON order), set in show.ejs.
(function () {
    const el = document.getElementById("map");
    if (!el || typeof L === "undefined" || !Array.isArray(coordinates)) return;

    const [lng, lat] = coordinates;
    const map = L.map(el).setView([lat, lng], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    L.marker([lat, lng]).addTo(map).bindPopup(el.dataset.label || "").openPopup();
})();
