(() => {
  const container = document.querySelector("#store-map");
  if (!container) return;

  const list = document.querySelector("[data-store-list]");
  const status = document.querySelector("[data-store-status]");
  const input = document.querySelector("[data-store-search]");
  const caption = document.querySelector("[data-map-caption]");
  const error = document.querySelector("[data-map-error]");
  const data = window.WIKIWIKI_STORES || {};
  const valid = (store) => store && typeof store.id === "string" && typeof store.city === "string"
    && Number.isFinite(store.lat) && Math.abs(store.lat) <= 90
    && Number.isFinite(store.lng) && Math.abs(store.lng) <= 180;
  const confirmed = (data.confirmed || []).filter((store) => valid(store) && store.address && store.name);
  const isPreview = confirmed.length === 0;
  const stores = (isPreview ? data.preview || [] : confirmed).filter(valid);
  const areaBounds = [[40.36, -112.02], [40.80, -111.76]];
  const markers = new Map();
  let map;
  let markerLayer;

  function textElement(tag, className, value) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = value;
    return element;
  }

  function directions(store) {
    const link = textElement("a", "store-directions", "Get directions");
    const destination = `${store.name}, ${store.address}, ${store.city}, UT ${store.zip || ""}`;
    link.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function showMapError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  document.querySelector("[data-preview-notice]").hidden = !isPreview;
  caption.textContent = isPreview ? "Map preview · Sample locations only" : "Wikiwiki stockists · Selection and stock vary";
  document.querySelector("[data-store-tools]").hidden = stores.length === 0;

  if (window.L) {
    container.replaceChildren();
    map = L.map(container, { scrollWheelZoom: false }).fitBounds(areaBounds);
    markerLayer = L.layerGroup().addTo(map);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    let failedTiles = 0;
    tiles.on("tileerror", () => {
      failedTiles += 1;
      showMapError("Some map tiles could not load. Location information is also listed beside the map.");
    });
    tiles.on("loading", () => { failedTiles = 0; });
    tiles.on("load", () => { if (failedTiles === 0) error.hidden = true; });
    if ("ResizeObserver" in window) new ResizeObserver(() => map.invalidateSize()).observe(container);
  } else {
    container.replaceChildren(textElement("p", "map-loading", "Map unavailable"));
    showMapError("The map could not load. You can still browse the location list and store directory.");
  }

  function render() {
    const query = input.value.trim().toLowerCase();
    const matches = stores.filter((store) => [store.city, store.address, store.zip, store.name]
      .filter(Boolean).join(" ").toLowerCase().includes(query));
    list.replaceChildren();
    markers.clear();
    markerLayer?.clearLayers();
    status.textContent = `${matches.length} ${isPreview ? "sample " : ""}location${matches.length === 1 ? "" : "s"}${query ? " found" : ""}`;

    matches.forEach((store) => {
      const number = stores.indexOf(store) + 1;
      const item = document.createElement("li");
      item.className = "store-item";
      const content = document.createElement("div");
      content.append(textElement("h4", "store-name", store.city));
      content.append(textElement("p", "store-address", isPreview ? "Sample pin · Address not confirmed" : `${store.name} · ${store.address}, UT ${store.zip || ""}`));
      const actions = document.createElement("div");
      actions.className = "store-actions";
      if (map) {
        const button = textElement("button", "store-map-button", "View on map");
        button.type = "button";
        button.setAttribute("aria-label", `View ${store.city}${isPreview ? " sample" : ` ${store.address}`} on map`);
        button.addEventListener("click", () => {
          map.setView([store.lat, store.lng], isPreview ? 12 : 16, { animate: false });
          markers.get(store.id)?.openPopup();
          container.scrollIntoView({ block: "nearest", behavior: "instant" });
        });
        actions.append(button);
      }
      if (!isPreview) actions.append(directions(store));
      content.append(actions);
      item.append(textElement("span", "store-number", String(number).padStart(2, "0")), content);
      list.append(item);

      if (map) {
        const popup = document.createElement("div");
        popup.append(textElement("strong", "popup-title", isPreview ? `${store.city} · Sample location` : store.name));
        popup.append(textElement("p", "popup-copy", isPreview ? "Preview only. This pin is not a confirmed store address." : `${store.address}, ${store.city}, UT ${store.zip || ""}`));
        if (!isPreview) popup.append(directions(store));
        const marker = L.marker([store.lat, store.lng], {
          title: `${store.city}${isPreview ? " (sample location)" : ` - ${store.address}`}`,
          alt: `${store.city}${isPreview ? " sample pin" : " stockist"}`,
          icon: L.divIcon({ className: "wiki-marker", html: `<span>${number}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }),
        }).bindPopup(popup).addTo(markerLayer);
        markers.set(store.id, marker);
      }
    });

    if (!matches.length) list.append(textElement("li", "store-empty", "No locations match your search. Try a nearby city."));
    if (map) {
      if (matches.length) map.fitBounds(matches.map((store) => [store.lat, store.lng]), { padding: [38, 38], maxZoom: 13, animate: false });
      else map.fitBounds(areaBounds, { animate: false });
    }
  }

  input.addEventListener("input", render);
  render();
})();
