/**
 * MÜNCHEN Full-Screen City Map & Saved Places Atlas (`map.js`)
 *
 * Loads all episode locations statically from `data/episodes.js` and stores
 * personal pins and saved places in browser `localStorage`.
 */
(() => {
  const BOOKMARKS_STORAGE_KEY = "muenchen_custom_pins_v1";

  const KNOWN_VIERTEL = [
    "Altstadt",
    "Lehel",
    "Maxvorstadt",
    "Schwabing",
    "Glockenbachviertel",
    "Isarvorstadt",
    "Ludwigsvorstadt",
    "Haidhausen",
    "Au",
    "Untergiesing",
    "Obergiesing",
    "Neuhausen",
    "Nymphenburg",
    "Westend",
    "Schwanthalerhöhe",
    "Sendling",
    "Bogenhausen",
    "Thalkirchen",
    "Laim",
    "Pasing"
  ];

  const state = {
    episodes: [],
    places: [],
    scope: "all", // "all" | "favorites" | "bookmarks"
    episodeId: "",
    placeType: "",
    search: "",
    activePlaceId: null,
    drawerCollapsedDesktop: false,
    mobileDrawerOpen: false,
    droppingPin: false,
    draftMarker: null
  };

  const els = {
    shell: document.getElementById("atlas-shell"),
    panel: document.getElementById("atlas-panel"),
    backdrop: document.getElementById("atlas-backdrop"),
    toggleDrawerBtn: document.getElementById("toggle-drawer-btn"),
    toggleDrawerLabel: document.getElementById("toggle-drawer-label"),

    scopeTabs: document.querySelectorAll(".scope-tab"),
    countAll: document.getElementById("count-all"),
    countFavorites: document.getElementById("count-favorites"),
    countBookmarks: document.getElementById("count-bookmarks"),

    searchInput: document.getElementById("atlas-search"),
    episodeSelect: document.getElementById("atlas-episode-select"),
    typePills: document.querySelectorAll(".type-pill"),
    list: document.getElementById("atlas-list"),

    visibleSummary: document.getElementById("atlas-visible-summary"),
    fitVisibleBtn: document.getElementById("fit-visible-btn"),
    addPinBtn: document.getElementById("add-pin-btn"),

    dropBanner: document.getElementById("drop-banner"),
    cancelDropBtn: document.getElementById("cancel-drop-btn"),
    pinForm: document.getElementById("pin-form"),
    pinCoordsLabel: document.getElementById("pin-coords-label"),
    pinName: document.getElementById("pin-name"),
    pinTag: document.getElementById("pin-tag"),
    pinViertel: document.getElementById("pin-viertel"),
    pinAddress: document.getElementById("pin-address"),
    pinWebsite: document.getElementById("pin-website"),
    pinNote: document.getElementById("pin-note"),
    pinFavorite: document.getElementById("pin-favorite"),
    pinLat: document.getElementById("pin-lat"),
    pinLng: document.getElementById("pin-lng"),
    pinCancelBtn: document.getElementById("pin-cancel-btn")
  };

  let map = null;
  let baseTileLayer = null;
  let placesLayerGroup = null;
  const layerByPlaceId = new Map();

  function isMobile() {
    return window.innerWidth <= 820;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readUrlState() {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace(/^#/, "");
    if (hash === "favorites" || params.get("filter") === "favorites") {
      state.scope = "favorites";
    } else if (hash === "bookmarks" || params.get("filter") === "bookmarks") {
      state.scope = "bookmarks";
    }
    if (params.get("episode")) {
      state.episodeId = params.get("episode");
    }
  }

  function syncUrlHash() {
    if (!window.history || !window.history.replaceState) return;
    const nextHash = state.scope === "all" ? "" : `#${state.scope}`;
    const base = window.location.pathname + window.location.search;
    window.history.replaceState(null, "", base + nextHash);
  }

  function inferViertel(address, episodeViertel, note = "") {
    if (address && address.includes(",") && !address.includes("→") && !address.includes("↔")) {
      const tail = address
        .split(",")
        .pop()
        .trim()
        .replace(/^\d{5}\s+/, "")
        .trim();
      if (tail && !/\d/.test(tail)) return tail;
    }

    const hay = `${address || ""} ${note || ""}`.toLowerCase();
    for (const v of KNOWN_VIERTEL) {
      if (hay.includes(v.toLowerCase())) return v;
    }

    if (episodeViertel) {
      return episodeViertel.split("·")[0].trim();
    }
    return "";
  }

  function slugify(value) {
    return (
      String(value || "")
        .toLowerCase()
        .trim()
        .replace(/ä/g, "ae")
        .replace(/ö/g, "oe")
        .replace(/ü/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "pin"
    );
  }

  function readStoredPins() {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeStoredPins(pins) {
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(pins || []));
    } catch (_) {
      // Ignore storage quota / private-mode errors
    }
  }

  function buildFromStaticEpisodes() {
    const episodes = window.MUNICH_EPISODES || [];
    const places = [];
    episodes.forEach((ep, eIdx) => {
      const highlights = (ep.map && ep.map.highlights) || [];
      highlights.forEach((h, hIdx) => {
        const address = h.address || "";
        const note = h.note || "";
        places.push({
          id: h.id,
          episodeId: ep.id,
          source: "episode",
          type: h.type || "building",
          dashed: h.dashed !== false,
          name: h.name,
          tag: h.tag || "",
          address,
          viertel: h.viertel || inferViertel(address, ep.viertel || "", note),
          note,
          coords: h.coords,
          website: h.website || "",
          googleMapsUrl: h.googleMapsUrl || "",
          googleMapsQuery: h.googleMapsQuery || "",
          routeOrigin: h.routeOrigin || "",
          routeDestination: h.routeDestination || "",
          routeWaypoints: h.routeWaypoints || [],
          accentColor: ep.accentColor || "#2B6A6C",
          isFavorite:
            window.MunichFavorites && window.MunichFavorites.isFavorite(h.id),
          sortOrder: eIdx * 100 + hIdx,
          episodeNumber: ep.number,
          episodeTitle: ep.title
        });
      });
    });

    return {
      episodes: episodes.map((e) => ({
        id: e.id,
        number: e.number,
        title: e.title,
        viertel: e.viertel,
        accentColor: e.accentColor || "#2B6A6C"
      })),
      places
    };
  }

  function sortNewestFirst() {
    state.episodes.sort(
      (a, b) => (parseInt(b.number, 10) || 0) - (parseInt(a.number, 10) || 0)
    );
    state.places.sort((a, b) => {
      const aPin = a.source === "bookmark" ? 1 : 0;
      const bPin = b.source === "bookmark" ? 1 : 0;
      if (aPin !== bPin) return bPin - aPin;
      const aNum = parseInt(a.episodeNumber, 10) || 0;
      const bNum = parseInt(b.episodeNumber, 10) || 0;
      if (aNum !== bNum) return bNum - aNum;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
  }

  function loadAtlasData() {
    if (window.MunichFavorites) {
      window.MunichFavorites.load();
    }
    const staticData = buildFromStaticEpisodes();
    const customPins = readStoredPins().map((bm) => ({
      ...bm,
      source: "bookmark",
      type: "building",
      isFavorite:
        window.MunichFavorites && window.MunichFavorites.isFavorite(bm.id)
    }));

    state.episodes = staticData.episodes;
    state.places = [...staticData.places, ...customPins];
    sortNewestFirst();
    populateEpisodeDropdown();
    refreshAll(true);
  }

  function populateEpisodeDropdown() {
    const current = state.episodeId;
    let html = `<option value="">All episodes &amp; custom pins</option>`;
    state.episodes.forEach((ep) => {
      html += `<option value="${escapeHtml(ep.id)}">${escapeHtml(
        `Ep. ${ep.number} · ${ep.title}`
      )}</option>`;
    });
    if (state.places.some((p) => p.source === "bookmark")) {
      html += `<option value="__bookmarks__">My custom pins only</option>`;
    }
    els.episodeSelect.innerHTML = html;
    els.episodeSelect.value = current;
  }

  function isPlaceFavorited(place) {
    if (window.MunichFavorites && window.MunichFavorites.isLoaded()) {
      return window.MunichFavorites.isFavorite(place.id);
    }
    return Boolean(place.isFavorite);
  }

  function getFilteredPlaces() {
    const q = state.search.trim().toLowerCase();
    return state.places.filter((p) => {
      const fav = isPlaceFavorited(p);
      if (state.scope === "favorites" && !fav) return false;
      if (state.scope === "bookmarks" && p.source !== "bookmark") return false;

      if (state.episodeId === "__bookmarks__") {
        if (p.source !== "bookmark") return false;
      } else if (state.episodeId && p.episodeId !== state.episodeId) {
        return false;
      }

      if (state.placeType && p.type !== state.placeType) return false;

      if (q) {
        const hay = [
          p.name,
          p.tag,
          p.address,
          p.viertel,
          p.note,
          p.episodeTitle,
          p.episodeNumber
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateCounts(filtered) {
    els.countAll.textContent = String(state.places.length);
    els.countFavorites.textContent = String(
      state.places.filter((p) => isPlaceFavorited(p)).length
    );
    els.countBookmarks.textContent = String(
      state.places.filter((p) => p.source === "bookmark").length
    );

    els.scopeTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.scope === state.scope);
    });

    const scopeLabel =
      state.scope === "favorites"
        ? "saved"
        : state.scope === "bookmarks"
        ? "pinned"
        : "in Munich";
    els.visibleSummary.textContent = `${filtered.length} ${
      filtered.length === 1 ? "place" : "places"
    } ${scopeLabel}`;
  }

  // =========================================================
  // MAP RENDERING
  // =========================================================
  function createBaseMapLayer() {
    const mode = window.MunichTheme ? window.MunichTheme.getMode() : "light";
    if (typeof L.maplibreGL === "function") {
      const styleUrl = window.MunichTheme
        ? window.MunichTheme.mapStyleUrl(mode)
        : "https://tiles.openfreemap.org/styles/positron";
      return L.maplibreGL({
        style: styleUrl,
        attribution:
          '&copy; <a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      });
    }
    const rasterUrl =
      mode === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    return L.tileLayer(rasterUrl, {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxNativeZoom: 18,
      maxZoom: 19
    });
  }

  function initMap() {
    if (map || typeof window.L === "undefined") return;

    map = L.map("atlas-map", {
      center: [48.1351, 11.5820],
      zoom: 13,
      zoomControl: false,
      attributionControl: true
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);
    baseTileLayer = createBaseMapLayer().addTo(map);
    placesLayerGroup = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      if (!state.droppingPin) return;
      openPinFormAt(e.latlng.lat, e.latlng.lng);
    });
  }

  function createColoredPinIcon(color, isFav, isBookmark) {
    return L.divIcon({
      className: "",
      html: `<div class="munich-pin${isFav ? " is-fav" : ""}${
        isBookmark ? " is-bookmark" : ""
      }" style="--pin-color: ${escapeHtml(color)};">
        <span class="munich-pin-ring"></span>
        <span class="munich-pin-core"></span>
      </div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -12]
    });
  }

  function atlasPopupMarkup(p) {
    const fav = isPlaceFavorited(p);
    const bmSvg = window.MunichFavorites
      ? window.MunichFavorites.bookmarkIconSvg(fav, 12)
      : "";
    const gmapsUrl = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.buildUrl(p)
      : "";
    const pinSvg = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.pinIconSvg(12)
      : "";
    const websiteUrl = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.getWebsite(p)
      : "";
    const globeSvg = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.globeIconSvg(12)
      : "";

    const gmapsLink = gmapsUrl
      ? `<a class="ext-link-pill" href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer">${pinSvg}<span>${
          p.type === "route" ? "Route ↗" : "Google Maps ↗"
        }</span></a>`
      : "";
    const siteLink = websiteUrl
      ? `<a class="ext-link-pill" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer">${globeSvg}<span>Website ↗</span></a>`
      : "";

    const footerHtml =
      p.source === "bookmark"
        ? `
          <div class="popup-footer">
            <div class="popup-links">${gmapsLink}${siteLink}</div>
            <button type="button" class="popup-delete-btn" data-delete-pin="${escapeHtml(p.id)}">Delete</button>
          </div>
        `
        : `
          <div class="popup-footer">
            <a class="popup-episode-link" href="index.html#${escapeHtml(p.episodeId)}">
              Ep. ${escapeHtml(p.episodeNumber)} · ${escapeHtml(p.episodeTitle)} ↗
            </a>
            <div class="popup-links">${gmapsLink}${siteLink}</div>
          </div>
        `;

    return `
      <div class="popup-top">
        <span class="popup-kicker" style="color: ${escapeHtml(p.accentColor)};">
          ${escapeHtml(p.tag || p.viertel || p.type)}
        </span>
        <button
          type="button"
          class="popup-fav-btn${fav ? " is-fav" : ""}"
          data-fav-id="${escapeHtml(p.id)}"
          data-fav-mode="label"
          aria-pressed="${fav ? "true" : "false"}"
        >${bmSvg}<span>${fav ? "Saved" : "Save"}</span></button>
      </div>
      <div class="popup-title">${escapeHtml(p.name)}</div>
      ${p.address ? `<div class="popup-address">${escapeHtml(p.address)}</div>` : ""}
      <div class="popup-note">${escapeHtml(p.note)}</div>
      ${footerHtml}
    `;
  }

  function renderMapLayers(filtered, shouldFit = false) {
    if (!map || !placesLayerGroup) return;

    placesLayerGroup.clearLayers();
    layerByPlaceId.clear();

    const ordered = [...filtered].sort((a, b) => {
      const rank = { area: 0, route: 1, building: 2 };
      return (rank[a.type] ?? 2) - (rank[b.type] ?? 2);
    });

    ordered.forEach((p) => {
      const color = p.accentColor || "#2B6A6C";
      const fav = isPlaceFavorited(p);
      let layer;

      if (p.type === "area") {
        layer = L.polygon(p.coords, {
          color,
          weight: fav ? 2.2 : 1.5,
          opacity: fav ? 0.95 : 0.78,
          dashArray: "5 6",
          fillColor: color,
          fillOpacity: fav ? 0.2 : 0.12
        }).addTo(placesLayerGroup);
      } else if (p.type === "route") {
        const line = L.polyline(p.coords, {
          color,
          weight: fav ? 3.8 : 3,
          opacity: 0.92,
          dashArray: p.dashed === false ? null : "6 8",
          lineCap: "round",
          lineJoin: "round"
        });
        const isDark = window.MunichTheme && window.MunichTheme.getMode() === "dark";
        const startDot = L.circleMarker(p.coords[0], {
          radius: 4.5,
          color,
          weight: 2,
          fillColor: isDark ? "#221f1c" : "#fffdf9",
          fillOpacity: 1
        });
        const endDot = L.circleMarker(p.coords[p.coords.length - 1], {
          radius: 4.5,
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 1
        });
        layer = L.featureGroup([line, startDot, endDot]).addTo(placesLayerGroup);
      } else {
        layer = L.marker(p.coords, {
          icon: createColoredPinIcon(color, fav, p.source === "bookmark")
        }).addTo(placesLayerGroup);
      }

      layer.bindPopup(atlasPopupMarkup(p), { maxWidth: 300 });
      layer.on("click", () => setActivePlace(p.id, true));
      layerByPlaceId.set(p.id, { layer, place: p });
    });

    if (shouldFit && filtered.length > 0) {
      fitVisiblePlaces(filtered);
    }
  }

  function fitVisiblePlaces(filtered = getFilteredPlaces()) {
    if (!map || !filtered.length) return;
    const points = [];
    filtered.forEach((p) => {
      if (p.type === "area" || p.type === "route") {
        (p.coords || []).forEach((pt) => {
          if (Array.isArray(pt) && pt.length === 2) points.push(pt);
        });
      } else if (Array.isArray(p.coords) && p.coords.length === 2) {
        points.push(p.coords);
      }
    });
    if (!points.length) return;
    if (points.length === 1) {
      map.flyTo(points[0], 15, { duration: 0.7 });
      return;
    }
    map.flyToBounds(L.latLngBounds(points), {
      padding: [55, 55],
      maxZoom: 15,
      duration: 0.75
    });
  }

  function renderPlacesList(filtered) {
    if (!filtered.length) {
      const emptyMsg =
        state.scope === "favorites"
          ? "No saved places yet. Click the bookmark button on any story card or map pin to keep your favorite Munich spots."
          : state.scope === "bookmarks"
          ? "No personal pins yet. Click 'Add Pin' on the map to drop your own spot in Munich."
          : "No Munich places match your current search or filter.";

      els.list.innerHTML = `
        <div class="atlas-empty">
          <p>${escapeHtml(emptyMsg)}</p>
          ${
            state.scope !== "all" || state.search || state.episodeId || state.placeType
              ? `<button type="button" class="mini-btn" id="reset-filters-btn">Show all places</button>`
              : ""
          }
        </div>
      `;

      const resetBtn = document.getElementById("reset-filters-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.scope = "all";
          state.episodeId = "";
          state.placeType = "";
          state.search = "";
          els.searchInput.value = "";
          els.episodeSelect.value = "";
          els.typePills.forEach((b) =>
            b.classList.toggle("active", b.dataset.type === "")
          );
          syncUrlHash();
          refreshAll(true);
        });
      }
      return;
    }

    els.list.innerHTML = filtered
      .map((p) => {
        const fav = isPlaceFavorited(p);
        const bmSvg = window.MunichFavorites
          ? window.MunichFavorites.bookmarkIconSvg(fav, 14)
          : "";
        const gmapsUrl = window.MunichGoogleMaps
          ? window.MunichGoogleMaps.buildUrl(p)
          : "";
        const pinSvg = window.MunichGoogleMaps
          ? window.MunichGoogleMaps.pinIconSvg(11)
          : "";
        const websiteUrl = window.MunichGoogleMaps
          ? window.MunichGoogleMaps.getWebsite(p)
          : "";
        const globeSvg = window.MunichGoogleMaps
          ? window.MunichGoogleMaps.globeIconSvg(11)
          : "";
        const badgeLabel =
          p.source === "bookmark"
            ? "My Pin"
            : `Ep. ${p.episodeNumber} · ${p.viertel || p.episodeTitle}`;

        return `
          <div
            class="atlas-item${p.id === state.activePlaceId ? " active" : ""}"
            role="listitem"
            tabindex="0"
            data-place-id="${escapeHtml(p.id)}"
            style="--item-color: ${escapeHtml(p.accentColor || "#2B6A6C")};"
          >
            <div style="min-width:0;flex:1;">
              <div class="atlas-item-origin">
                <span class="place-dot ${escapeHtml(p.type)}" style="--dot-color: ${escapeHtml(
          p.accentColor || "#2B6A6C"
        )};"></span>
                <span>${escapeHtml(badgeLabel)}</span>
              </div>
              <div class="atlas-item-name">${escapeHtml(p.name)}</div>
              ${p.address ? `<div class="atlas-item-address">${escapeHtml(p.address)}</div>` : ""}
              <div class="atlas-item-foot">
                ${p.tag ? `<span class="atlas-item-tag">${escapeHtml(p.tag)}</span>` : ""}
                ${
                  gmapsUrl
                    ? `<a class="ext-link-pill" href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer" data-ext-link>${pinSvg}<span>Maps ↗</span></a>`
                    : ""
                }
                ${
                  websiteUrl
                    ? `<a class="ext-link-pill" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer" data-ext-link>${globeSvg}<span>Site ↗</span></a>`
                    : ""
                }
              </div>
            </div>
            <button
              type="button"
              class="fav-btn${fav ? " is-fav" : ""}"
              data-fav-id="${escapeHtml(p.id)}"
              data-fav-mode="icon"
              aria-pressed="${fav ? "true" : "false"}"
              aria-label="Save ${escapeHtml(p.name)}"
              title="${fav ? "Remove from saved places" : "Save place"}"
            >${bmSvg}</button>
          </div>
        `;
      })
      .join("");

    els.list.querySelectorAll(".atlas-item").forEach((card) => {
      const activate = (e) => {
        if (e.target && e.target.closest("[data-fav-id], [data-ext-link]")) return;
        const id = card.dataset.placeId;
        if (isMobile()) setMobileDrawer(false);
        focusPlaceOnMap(id);
      };
      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target && e.target.closest("[data-fav-id], [data-ext-link]")) return;
          e.preventDefault();
          activate(e);
        }
      });
    });
  }

  function setActivePlace(id, scrollList = false) {
    state.activePlaceId = id;
    els.list.querySelectorAll(".atlas-item").forEach((el) => {
      const match = el.dataset.placeId === id;
      el.classList.toggle("active", match);
      if (match && scrollList) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  function focusPlaceOnMap(id) {
    const item = layerByPlaceId.get(id);
    if (!item || !map) return;

    setActivePlace(id, false);
    const { layer, place } = item;
    if (place.type === "area" || place.type === "route") {
      map.flyToBounds(layer.getBounds(), { padding: [70, 70], duration: 0.75 });
      const popupPt =
        place.type === "route"
          ? place.coords[Math.floor(place.coords.length / 2)]
          : layer.getBounds().getCenter();
      layer.openPopup(popupPt);
    } else {
      map.flyTo(place.coords, 16, { duration: 0.75 });
      layer.openPopup();
    }
  }

  function refreshAll(shouldFit = false) {
    const filtered = getFilteredPlaces();
    updateCounts(filtered);
    renderPlacesList(filtered);
    renderMapLayers(filtered, shouldFit);
  }

  // =========================================================
  // CUSTOM PIN CREATION & DELETION
  // =========================================================
  function setDropPinMode(active) {
    state.droppingPin = active;
    els.dropBanner.hidden = !active;
    els.shell.classList.toggle("dropping-pin", active);
    if (!active) {
      els.pinForm.hidden = true;
      if (state.draftMarker && map) {
        map.removeLayer(state.draftMarker);
        state.draftMarker = null;
      }
    }
  }

  function openPinFormAt(lat, lng) {
    const latFixed = Number(lat).toFixed(4);
    const lngFixed = Number(lng).toFixed(4);

    if (state.draftMarker && map) map.removeLayer(state.draftMarker);
    state.draftMarker = L.marker([lat, lng], {
      icon: createColoredPinIcon("#C86D3B", true, true)
    }).addTo(map);

    els.pinLat.value = latFixed;
    els.pinLng.value = lngFixed;
    els.pinCoordsLabel.textContent = `${latFixed}° N, ${lngFixed}° E`;
    els.dropBanner.hidden = true;
    els.pinForm.hidden = false;
    els.pinName.focus();
  }

  els.addPinBtn.addEventListener("click", () => {
    if (state.droppingPin || !els.pinForm.hidden) {
      setDropPinMode(false);
    } else {
      if (isMobile()) setMobileDrawer(false);
      setDropPinMode(true);
    }
  });

  els.cancelDropBtn.addEventListener("click", () => setDropPinMode(false));
  els.pinCancelBtn.addEventListener("click", () => setDropPinMode(false));

  els.pinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = els.pinName.value.trim();
    const lat = parseFloat(els.pinLat.value);
    const lng = parseFloat(els.pinLng.value);
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const rawWebsite = els.pinWebsite ? els.pinWebsite.value.trim() : "";
    const website =
      rawWebsite && !/^https?:\/\//i.test(rawWebsite)
        ? `https://${rawWebsite}`
        : rawWebsite;
    const address = els.pinAddress.value.trim();
    const viertel = els.pinViertel.value.trim() || inferViertel(address, "");
    const id = `pin-${slugify(name)}-${Date.now().toString(36).slice(-4)}`;
    const isFav = Boolean(els.pinFavorite.checked);

    const newPin = {
      id,
      episodeId: null,
      source: "bookmark",
      type: "building",
      dashed: true,
      name,
      tag: els.pinTag.value.trim() || "Personal pin",
      address,
      viertel,
      note: els.pinNote.value.trim(),
      coords: [lat, lng],
      website,
      accentColor: "#C86D3B",
      isFavorite: isFav,
      sortOrder: 9999
    };

    const stored = readStoredPins();
    stored.push(newPin);
    writeStoredPins(stored);

    state.places.push(newPin);
    sortNewestFirst();
    if (isFav && window.MunichFavorites) {
      window.MunichFavorites.setFavorite(newPin.id, true);
    }

    els.pinForm.reset();
    els.pinFavorite.checked = true;
    setDropPinMode(false);
    populateEpisodeDropdown();
    refreshAll(false);
    focusPlaceOnMap(newPin.id);
  });

  document.addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-delete-pin]");
    if (!delBtn) return;
    e.preventDefault();
    const pinId = delBtn.getAttribute("data-delete-pin");

    writeStoredPins(readStoredPins().filter((bm) => bm.id !== pinId));
    state.places = state.places.filter((p) => p.id !== pinId);
    if (window.MunichFavorites && window.MunichFavorites.isFavorite(pinId)) {
      window.MunichFavorites.setFavorite(pinId, false);
    }
    populateEpisodeDropdown();
    refreshAll(false);
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== BOOKMARKS_STORAGE_KEY) return;
    loadAtlasData();
  });

  // =========================================================
  // DRAWER, FILTER & KEYBOARD EVENTS
  // =========================================================
  function setDesktopDrawerCollapsed(collapsed) {
    state.drawerCollapsedDesktop = collapsed;
    els.shell.classList.toggle("drawer-collapsed", collapsed);
    els.toggleDrawerLabel.textContent = collapsed ? "Show List" : "Hide List";
    if (map) setTimeout(() => map.invalidateSize(), 280);
  }

  const closeSheetBtn = document.getElementById("close-sheet-btn");
  const mobileListTab = document.getElementById("mobile-list-tab");
  const mobileMapTab = document.getElementById("mobile-atlas-map-tab");

  function setMobileDrawer(open) {
    state.mobileDrawerOpen = open;
    els.panel.classList.toggle("mobile-open", open);
    els.backdrop.classList.toggle("open", open);
    if (mobileListTab) mobileListTab.classList.toggle("active", open);
    if (mobileMapTab) mobileMapTab.classList.toggle("active", !open);
  }

  els.toggleDrawerBtn.addEventListener("click", () => {
    if (isMobile()) {
      setMobileDrawer(!state.mobileDrawerOpen);
    } else {
      setDesktopDrawerCollapsed(!state.drawerCollapsedDesktop);
    }
  });

  if (closeSheetBtn) {
    closeSheetBtn.addEventListener("click", () => setMobileDrawer(false));
  }
  if (mobileListTab) {
    mobileListTab.addEventListener("click", () =>
      setMobileDrawer(!state.mobileDrawerOpen)
    );
  }
  if (mobileMapTab) {
    mobileMapTab.addEventListener("click", () => setMobileDrawer(false));
  }

  els.backdrop.addEventListener("click", () => setMobileDrawer(false));

  els.fitVisibleBtn.addEventListener("click", () => {
    if (map) map.closePopup();
    fitVisiblePlaces();
  });

  els.scopeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.scope = tab.dataset.scope;
      syncUrlHash();
      refreshAll(true);
    });
  });

  els.searchInput.addEventListener("input", () => {
    state.search = els.searchInput.value;
    refreshAll(false);
  });

  els.episodeSelect.addEventListener("change", () => {
    state.episodeId = els.episodeSelect.value;
    refreshAll(true);
  });

  els.typePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.placeType = pill.dataset.type;
      els.typePills.forEach((p) =>
        p.classList.toggle("active", p.dataset.type === state.placeType)
      );
      refreshAll(false);
    });
  });

  window.addEventListener("munich:color-mode-changed", () => {
    if (!map) return;
    if (baseTileLayer) map.removeLayer(baseTileLayer);
    baseTileLayer = createBaseMapLayer().addTo(map);
    renderMapLayers(getFilteredPlaces(), false);
  });

  window.addEventListener("munich:favorites-changed", (e) => {
    const changedId = e.detail && e.detail.changedId;
    state.places.forEach((p) => {
      p.isFavorite =
        window.MunichFavorites && window.MunichFavorites.isFavorite(p.id);
    });

    if (state.scope === "favorites") {
      refreshAll(false);
      return;
    }

    const filtered = getFilteredPlaces();
    updateCounts(filtered);
    renderPlacesList(filtered);

    const refreshLayer = (item) => {
      const fav = isPlaceFavorited(item.place);
      item.layer.setPopupContent(atlasPopupMarkup(item.place));
      if (item.place.type === "building" && item.layer.setIcon) {
        item.layer.setIcon(
          createColoredPinIcon(
            item.place.accentColor || "#2B6A6C",
            fav,
            item.place.source === "bookmark"
          )
        );
      }
    };

    if (changedId && layerByPlaceId.has(changedId)) {
      refreshLayer(layerByPlaceId.get(changedId));
    } else if (!changedId) {
      // Cross-tab storage sync: refresh all visible markers/popups in-place
      layerByPlaceId.forEach(refreshLayer);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.key === "Escape") {
        document.activeElement.blur();
        setDropPinMode(false);
      }
      return;
    }
    if (e.key === "Escape" && (state.droppingPin || !els.pinForm.hidden)) {
      setDropPinMode(false);
    } else if (e.key === "b" || e.key === "B") {
      if (isMobile()) {
        setMobileDrawer(!state.mobileDrawerOpen);
      } else {
        setDesktopDrawerCollapsed(!state.drawerCollapsedDesktop);
      }
    } else if (e.key === "f" || e.key === "F") {
      state.scope = state.scope === "favorites" ? "all" : "favorites";
      syncUrlHash();
      refreshAll(true);
    }
  });

  window.addEventListener("resize", () => {
    if (map) map.invalidateSize();
  });

  // =========================================================
  // INIT
  // =========================================================
  readUrlState();
  initMap();
  loadAtlasData();
})();
