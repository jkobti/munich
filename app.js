/**
 * MÜNCHEN Storytelling Journal Controller (`app.js`)
 *
 * Renders the active episode, slide-over episode shelf, reading progress bar,
 * and sticky companion Leaflet + OpenFreeMap map.
 */
(() => {
  const episodes = [...(window.MUNICH_EPISODES || [])].reverse();
  if (!episodes.length) return;

  const state = {
    episodeIndex: 0,
    activeHighlightId: null,
    mapHiddenDesktop: false,
    mobileMapOpen: false,
    shelfOpen: false
  };

  const els = {
    shell: document.getElementById("journal-shell"),
    article: document.getElementById("story-article"),
    progressFill: document.getElementById("reading-progress-fill"),

    shelf: document.getElementById("episode-shelf"),
    shelfBackdrop: document.getElementById("shelf-backdrop"),
    shelfList: document.getElementById("episode-shelf-list"),
    openShelfBtn: document.getElementById("open-shelf-btn"),
    closeShelfBtn: document.getElementById("close-shelf-btn"),
    episodeCountBadge: document.getElementById("episode-count-badge"),

    mapCol: document.getElementById("story-map-col"),
    mapSpotCount: document.getElementById("map-spot-count"),
    mapChips: document.getElementById("map-chips"),
    toggleMapBtn: document.getElementById("toggle-map-btn"),
    toggleMapLabel: document.getElementById("toggle-map-label"),
    resetMapBtn: document.getElementById("reset-map-btn"),
    hideMapBtn: document.getElementById("hide-map-btn"),
    mobileStoryTab: document.getElementById("mobile-story-tab"),
    mobileMapTab: document.getElementById("mobile-map-tab")
  };

  let map = null;
  let baseTileLayer = null;
  let activeLayerGroup = null;
  let otherEpisodesLayerGroup = null;
  const highlightLayers = new Map();

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentEpisode() {
    return episodes[state.episodeIndex];
  }

  function isMobileLayout() {
    return window.innerWidth <= 1060;
  }

  function syncScrollLock() {
    document.body.classList.toggle(
      "scroll-locked",
      Boolean(state.shelfOpen || state.mobileMapOpen)
    );
  }

  function syncHash() {
    const ep = currentEpisode();
    if (ep && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#${ep.id}`);
    }
  }

  function readInitialEpisodeFromHash() {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return 0;
    const idx = episodes.findIndex((e) => e.id === hash);
    return idx >= 0 ? idx : 0;
  }

  // =========================================================
  // EPISODE SHELF
  // =========================================================
  function setShelfOpen(open) {
    state.shelfOpen = open;
    els.shelf.classList.toggle("open", open);
    els.shelfBackdrop.classList.toggle("open", open);
    els.openShelfBtn.setAttribute("aria-expanded", open ? "true" : "false");
    syncScrollLock();
  }

  function renderShelf() {
    els.episodeCountBadge.textContent = pad2(episodes.length);
    els.shelfList.innerHTML = "";

    episodes.forEach((ep, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shelf-card" + (idx === state.episodeIndex ? " active" : "");
      btn.style.setProperty("--card-accent", ep.accentColor || "#2B6A6C");

      const thumbHtml =
        ep.hero && ep.hero.image
          ? `<img class="shelf-thumb" src="${escapeHtml(ep.hero.image)}" alt="" loading="lazy" />`
          : `<div class="shelf-thumb" aria-hidden="true"></div>`;

      btn.innerHTML = `
        ${thumbHtml}
        <div>
          <div class="shelf-meta">
            <span class="shelf-dot"></span>
            <span>Ep. ${escapeHtml(ep.number)}</span>
            ${ep.aspect ? `<span>· ${escapeHtml(ep.aspect)}</span>` : ""}
          </div>
          <div class="shelf-card-title">${escapeHtml(ep.title)}</div>
          <div class="shelf-card-viertel">${escapeHtml(ep.viertel || ep.date)}</div>
        </div>
      `;

      btn.addEventListener("click", () => {
        goToEpisode(idx);
        setShelfOpen(false);
      });
      els.shelfList.appendChild(btn);
    });
  }

  // =========================================================
  // STORY RENDERER
  // =========================================================
  function renderStory() {
    const ep = currentEpisode();
    const highlights = (ep.map && ep.map.highlights) || [];
    const highlightById = new Map(highlights.map((h) => [h.id, h]));

    // Apply gentle episode accent across the unified design system
    document.documentElement.style.setProperty(
      "--accent",
      ep.accentColor || "#2B6A6C"
    );

    const factsHtml = (ep.summary || [])
      .map(
        (item) => `
          <div class="fact-tile">
            <span class="fact-label">${escapeHtml(item.label)}</span>
            <span class="fact-value">${escapeHtml(item.value)}</span>
          </div>
        `
      )
      .join("");

    const heroHtml =
      ep.hero && ep.hero.image
        ? `
          <figure class="story-hero">
            <div class="story-hero-frame">
              <img src="${escapeHtml(ep.hero.image)}" alt="${escapeHtml(ep.title)}" />
            </div>
            <figcaption class="story-hero-caption">
              <span>${escapeHtml(ep.hero.caption || "")}</span>
              ${
                ep.hero.credit
                  ? `<span class="story-hero-credit">${escapeHtml(ep.hero.credit)}</span>`
                  : ""
              }
            </figcaption>
          </figure>
        `
        : "";

    const noteHtml = ep.storyNote
      ? `
        <aside class="story-note-box">
          <div class="story-note-label">${escapeHtml(ep.storyNote.label || "Field Note")}</div>
          <p class="story-note-text">${escapeHtml(ep.storyNote.text)}</p>
        </aside>
      `
      : "";

    const chaptersHtml = (ep.sections || [])
      .map((sec) => {
        const figHtml = sec.image
          ? `
            <figure class="chapter-figure">
              <img src="${escapeHtml(sec.image)}" alt="${escapeHtml(sec.heading)}" loading="lazy" />
              ${sec.imageCaption ? `<figcaption>${escapeHtml(sec.imageCaption)}</figcaption>` : ""}
            </figure>
          `
          : "";

        const paragraphsHtml = (sec.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join("");

        // Tips intentionally allow simple inline emphasis like <strong>
        const tipHtml = sec.tip
          ? `<div class="chapter-tip${sec.tip.warn ? " warn" : ""}">${sec.tip.text}</div>`
          : "";

        const placesHtml = (sec.placeIds || [])
          .map((pid) => highlightById.get(pid))
          .filter(Boolean)
          .map((h) => {
            const fav = window.MunichFavorites && window.MunichFavorites.isFavorite(h.id);
            const iconSvg = window.MunichFavorites
              ? window.MunichFavorites.bookmarkIconSvg(fav, 14)
              : "";
            const gmapsUrl = window.MunichGoogleMaps
              ? window.MunichGoogleMaps.buildUrl(h)
              : "";
            const pinSvg = window.MunichGoogleMaps
              ? window.MunichGoogleMaps.pinIconSvg(12)
              : "";
            const websiteUrl = window.MunichGoogleMaps
              ? window.MunichGoogleMaps.getWebsite(h)
              : "";
            const globeSvg = window.MunichGoogleMaps
              ? window.MunichGoogleMaps.globeIconSvg(12)
              : "";

            const linksHtml =
              gmapsUrl || websiteUrl
                ? `
                  <div class="place-card-links">
                    ${
                      gmapsUrl
                        ? `<a
                             class="ext-link-pill"
                             href="${escapeHtml(gmapsUrl)}"
                             target="_blank"
                             rel="noopener noreferrer"
                             data-ext-link
                           >${pinSvg}<span>${
                             h.type === "route" ? "Route in Google Maps ↗" : "Google Maps ↗"
                           }</span></a>`
                        : ""
                    }
                    ${
                      websiteUrl
                        ? `<a
                             class="ext-link-pill"
                             href="${escapeHtml(websiteUrl)}"
                             target="_blank"
                             rel="noopener noreferrer"
                             data-ext-link
                           >${globeSvg}<span>Website ↗</span></a>`
                        : ""
                    }
                  </div>
                `
                : "";

            return `
              <div class="place-card" role="button" tabindex="0" data-highlight-id="${escapeHtml(h.id)}">
                <div class="place-card-main">
                  <div class="place-card-top">
                    <span class="place-dot ${escapeHtml(h.type || "building")}"></span>
                    <span class="place-card-name">${escapeHtml(h.name)}</span>
                    ${h.tag ? `<span class="place-card-tag">${escapeHtml(h.tag)}</span>` : ""}
                  </div>
                  ${h.address ? `<div class="place-card-address">${escapeHtml(h.address)}</div>` : ""}
                  <div class="place-card-note">${escapeHtml(h.note)}</div>
                  ${linksHtml}
                </div>
                <div class="place-card-side">
                  <button
                    type="button"
                    class="fav-btn${fav ? " is-fav" : ""}"
                    data-fav-id="${escapeHtml(h.id)}"
                    data-fav-mode="icon"
                    aria-pressed="${fav ? "true" : "false"}"
                    aria-label="Save ${escapeHtml(h.name)}"
                    title="${fav ? "Remove from saved places" : "Save place"}"
                  >${iconSvg}</button>
                  <span class="show-on-map-hint">Map →</span>
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <section class="story-chapter">
            ${sec.kicker ? `<div class="chapter-kicker">${escapeHtml(sec.kicker)}</div>` : ""}
            <h2 class="chapter-heading">${escapeHtml(sec.heading)}</h2>
            ${figHtml}
            <div class="chapter-body">${paragraphsHtml}</div>
            ${tipHtml}
            ${placesHtml ? `<div class="places-stack">${placesHtml}</div>` : ""}
          </section>
        `;
      })
      .join("");

    const phrasesHtml = (ep.phrases || []).length
      ? `
        <section class="phrases-block">
          <div class="phrases-head">
            <h2 class="phrases-title">${escapeHtml(ep.phrasesTitle || "Heard Along the Way")}</h2>
            <p class="phrases-sub">Everyday phrases that fit this corner of Munich</p>
          </div>
          <div class="phrases-grid">
            ${ep.phrases
              .map(
                (p) => `
                  <div class="phrase-card">
                    <span class="phrase-de">${escapeHtml(p.de)}</span>
                    <span class="phrase-en">${escapeHtml(p.en)}</span>
                  </div>
                `
              )
              .join("")}
          </div>
        </section>
      `
      : "";

    const newerEp = state.episodeIndex > 0 ? episodes[state.episodeIndex - 1] : null;
    const olderEp =
      state.episodeIndex < episodes.length - 1 ? episodes[state.episodeIndex + 1] : null;

    const footerNavHtml = `
      <nav class="story-footer-nav" aria-label="Episode navigation">
        ${
          newerEp
            ? `
              <button type="button" class="footer-nav-card prev" id="footer-newer-btn">
                <span class="footer-nav-dir">← Newer Episode</span>
                <span class="footer-nav-title">${escapeHtml(newerEp.number)} · ${escapeHtml(newerEp.title)}</span>
              </button>
            `
            : "<div></div>"
        }
        ${
          olderEp
            ? `
              <button type="button" class="footer-nav-card next" id="footer-older-btn">
                <span class="footer-nav-dir">Earlier Episode →</span>
                <span class="footer-nav-title">${escapeHtml(olderEp.number)} · ${escapeHtml(olderEp.title)}</span>
              </button>
            `
            : `
              <a href="map.html" class="footer-nav-card next">
                <span class="footer-nav-dir">Explore All Episodes →</span>
                <span class="footer-nav-title">Browse All Places Map</span>
              </a>
            `
        }
      </nav>
    `;

    els.article.innerHTML = `
      <header class="story-header">
        <div class="story-eyebrow">
          <span>Episode ${escapeHtml(ep.number)}</span>
          ${ep.aspect ? `<span class="story-eyebrow-sep">·</span><span>${escapeHtml(ep.aspect)}</span>` : ""}
          <span class="story-eyebrow-sep">·</span>
          <span class="story-eyebrow-date">${escapeHtml(ep.date)}</span>
        </div>
        <h1 class="story-title">${escapeHtml(ep.title)}</h1>
        ${ep.viertel ? `<div class="story-viertel">${escapeHtml(ep.viertel)}</div>` : ""}
        <p class="story-lead">${escapeHtml(ep.lead)}</p>
        ${factsHtml ? `<div class="story-facts">${factsHtml}</div>` : ""}
      </header>
      ${heroHtml}
      ${noteHtml}
      ${chaptersHtml}
      ${phrasesHtml}
      ${footerNavHtml}
    `;

    // Bind inline place cards -> fly companion map directly to spot
    els.article.querySelectorAll(".place-card").forEach((card) => {
      const activate = (e) => {
        if (e.target && e.target.closest("[data-fav-id], [data-ext-link]")) return;
        const id = card.dataset.highlightId;
        if (isMobileLayout()) {
          setMobileMapOpen(true);
          setTimeout(() => focusHighlight(id, false), 260);
        } else {
          const wasHidden = state.mapHiddenDesktop;
          if (wasHidden) setDesktopMapHidden(false);
          setTimeout(() => focusHighlight(id, false), wasHidden ? 340 : 0);
        }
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

    const newerBtn = document.getElementById("footer-newer-btn");
    const olderBtn = document.getElementById("footer-older-btn");
    if (newerBtn) newerBtn.addEventListener("click", () => goToEpisode(state.episodeIndex - 1));
    if (olderBtn) olderBtn.addEventListener("click", () => goToEpisode(state.episodeIndex + 1));

    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadingProgress();
  }

  function updateReadingProgress() {
    if (!els.progressFill) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    els.progressFill.style.width = `${(ratio * 100).toFixed(1)}%`;
  }

  // =========================================================
  // COMPANION STORY MAP
  // =========================================================
  function createBaseMapLayer() {
    const mode = window.MunichTheme ? window.MunichTheme.getMode() : "dark";
    if (typeof L.maplibreGL === "function") {
      const styleUrl = window.MunichTheme
        ? window.MunichTheme.mapStyleUrl(mode)
        : "https://tiles.openfreemap.org/styles/dark";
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
    const ep = currentEpisode();

    map = L.map("munich-map", {
      center: ep.map.center,
      zoom: ep.map.zoom,
      zoomControl: false,
      attributionControl: true
    });

    L.control.zoom({ position: "topright" }).addTo(map);
    baseTileLayer = createBaseMapLayer().addTo(map);
    otherEpisodesLayerGroup = L.layerGroup().addTo(map);
    activeLayerGroup = L.layerGroup().addTo(map);
  }

  function createPinIcon(color, inactive = false, isFav = false) {
    return L.divIcon({
      className: "",
      html: `<div class="munich-pin${inactive ? " inactive" : ""}${
        isFav ? " is-fav" : ""
      }" style="--pin-color: ${escapeHtml(color)};">
        <span class="munich-pin-ring"></span>
        <span class="munich-pin-core"></span>
      </div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -12]
    });
  }

  function popupMarkup(h) {
    const fav = window.MunichFavorites && window.MunichFavorites.isFavorite(h.id);
    const bmSvg = window.MunichFavorites
      ? window.MunichFavorites.bookmarkIconSvg(fav, 12)
      : "";
    const gmapsUrl = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.buildUrl(h)
      : "";
    const pinSvg = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.pinIconSvg(12)
      : "";
    const websiteUrl = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.getWebsite(h)
      : "";
    const globeSvg = window.MunichGoogleMaps
      ? window.MunichGoogleMaps.globeIconSvg(12)
      : "";

    return `
      <div class="popup-top">
        <span class="popup-kicker">${escapeHtml(h.tag || h.viertel || h.type)}</span>
        <button
          type="button"
          class="popup-fav-btn${fav ? " is-fav" : ""}"
          data-fav-id="${escapeHtml(h.id)}"
          data-fav-mode="label"
          aria-pressed="${fav ? "true" : "false"}"
        >${bmSvg}<span>${fav ? "Saved" : "Save"}</span></button>
      </div>
      <div class="popup-title">${escapeHtml(h.name)}</div>
      ${h.address ? `<div class="popup-address">${escapeHtml(h.address)}</div>` : ""}
      <div class="popup-note">${escapeHtml(h.note)}</div>
      ${
        gmapsUrl || websiteUrl
          ? `
            <div class="popup-footer">
              <div class="popup-links">
                ${
                  gmapsUrl
                    ? `<a class="ext-link-pill" href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer">${pinSvg}<span>${
                        h.type === "route" ? "Route ↗" : "Google Maps ↗"
                      }</span></a>`
                    : ""
                }
                ${
                  websiteUrl
                    ? `<a class="ext-link-pill" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noopener noreferrer">${globeSvg}<span>Website ↗</span></a>`
                    : ""
                }
              </div>
            </div>
          `
          : ""
      }
    `;
  }

  function renderMapChips() {
    const ep = currentEpisode();
    const highlights = (ep.map && ep.map.highlights) || [];
    els.mapSpotCount.textContent = `${highlights.length} ${
      highlights.length === 1 ? "place" : "places"
    }`;

    els.mapChips.innerHTML = "";
    highlights.forEach((h) => {
      const fav = window.MunichFavorites && window.MunichFavorites.isFavorite(h.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-chip" + (h.id === state.activeHighlightId ? " active" : "");
      btn.dataset.highlightId = h.id;
      btn.innerHTML = `
        <span class="place-dot ${escapeHtml(h.type || "building")}"></span>
        <span>${escapeHtml(h.name)}</span>
        ${fav ? '<span class="map-chip-saved" aria-hidden="true">●</span>' : ""}
      `;
      btn.addEventListener("click", () => focusHighlight(h.id, true));
      els.mapChips.appendChild(btn);
    });
  }

  function renderMapLayers(shouldFly = true) {
    if (!map) return;

    activeLayerGroup.clearLayers();
    otherEpisodesLayerGroup.clearLayers();
    highlightLayers.clear();

    const active = currentEpisode();
    const accentColor = active.accentColor || "#2B6A6C";

    // Subtle dots for other episodes so readers can hop across Munich
    episodes.forEach((ep, idx) => {
      if (idx === state.episodeIndex || !ep.map || !ep.map.center) return;
      const marker = L.marker(ep.map.center, {
        icon: createPinIcon(ep.accentColor || "#847a70", true, false)
      }).addTo(otherEpisodesLayerGroup);
      marker.bindTooltip(`Ep. ${ep.number} · ${ep.title}`, {
        direction: "top",
        offset: [0, -8]
      });
      marker.on("click", () => goToEpisode(idx));
    });

    (active.map.highlights || []).forEach((h) => {
      let layer;
      if (h.type === "area") {
        layer = L.polygon(h.coords, {
          color: accentColor,
          weight: 1.6,
          opacity: 0.85,
          dashArray: "5 6",
          fillColor: accentColor,
          fillOpacity: 0.14
        }).addTo(activeLayerGroup);
      } else if (h.type === "route") {
        const line = L.polyline(h.coords, {
          color: accentColor,
          weight: 3.2,
          opacity: 0.92,
          dashArray: h.dashed === false ? null : "6 8",
          lineCap: "round",
          lineJoin: "round"
        });
        const isDark = window.MunichTheme && window.MunichTheme.getMode() === "dark";
        const startDot = L.circleMarker(h.coords[0], {
          radius: 4.5,
          color: accentColor,
          weight: 2,
          fillColor: isDark ? "#221f1c" : "#fffdf9",
          fillOpacity: 1
        });
        const endDot = L.circleMarker(h.coords[h.coords.length - 1], {
          radius: 4.5,
          color: accentColor,
          weight: 2,
          fillColor: accentColor,
          fillOpacity: 1
        });
        layer = L.featureGroup([line, startDot, endDot]).addTo(activeLayerGroup);
      } else {
        const fav = window.MunichFavorites && window.MunichFavorites.isFavorite(h.id);
        layer = L.marker(h.coords, {
          icon: createPinIcon(accentColor, false, fav)
        }).addTo(activeLayerGroup);
      }

      layer.bindPopup(popupMarkup(h), {
        maxWidth: 280,
        autoPanPaddingTopLeft: [16, 24],
        autoPanPaddingBottomRight: [16, 16]
      });
      layer.on("click", () => setActiveHighlight(h.id, true));
      highlightLayers.set(h.id, { layer, data: h });
    });

    if (shouldFly) {
      map.flyTo(active.map.center, active.map.zoom, {
        duration: 0.85,
        easeLinearity: 0.25
      });
    }
  }

  function setActiveHighlight(id, scrollStory = false) {
    state.activeHighlightId = id;

    els.article.querySelectorAll(".place-card").forEach((card) => {
      const match = card.dataset.highlightId === id;
      card.classList.toggle("active", match);
      if (match && scrollStory && !isMobileLayout()) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    els.mapChips.querySelectorAll(".map-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.highlightId === id);
    });
  }

  function focusHighlight(id, scrollStory = false) {
    const item = highlightLayers.get(id);
    if (!item || !map) return;

    setActiveHighlight(id, scrollStory);

    if (item.data.type === "area" || item.data.type === "route") {
      map.flyToBounds(item.layer.getBounds(), { padding: [55, 55], duration: 0.75 });
      const popupPt =
        item.data.type === "route"
          ? item.data.coords[Math.floor(item.data.coords.length / 2)]
          : item.layer.getBounds().getCenter();
      item.layer.openPopup(popupPt);
    } else {
      map.flyTo(item.data.coords, 16, { duration: 0.75 });
      item.layer.openPopup();
    }
  }

  // =========================================================
  // EPISODE & VIEW CONTROLS
  // =========================================================
  function goToEpisode(index) {
    const total = episodes.length;
    state.episodeIndex = (index + total) % total;
    state.activeHighlightId = null;

    renderShelf();
    renderStory();
    renderMapChips();
    syncHash();
    if (map) renderMapLayers(true);
  }

  function setDesktopMapHidden(hidden) {
    state.mapHiddenDesktop = hidden;
    els.shell.classList.toggle("map-hidden", hidden);
    els.toggleMapLabel.textContent = hidden ? "Show Episode Map" : "Episode Map";
    if (!hidden && map) {
      setTimeout(() => map.invalidateSize(), 280);
    }
  }

  function setMobileMapOpen(open) {
    state.mobileMapOpen = open;
    els.mapCol.classList.toggle("mobile-open", open);
    els.toggleMapLabel.textContent = open ? "Story" : "Episode Map";
    if (els.mobileStoryTab) els.mobileStoryTab.classList.toggle("active", !open);
    if (els.mobileMapTab) els.mobileMapTab.classList.toggle("active", open);
    syncScrollLock();
    if (open && map) {
      setTimeout(() => {
        map.invalidateSize();
        renderMapLayers(true);
      }, 240);
    }
  }

  // =========================================================
  // EVENTS
  // =========================================================
  els.openShelfBtn.addEventListener("click", () => setShelfOpen(!state.shelfOpen));
  els.closeShelfBtn.addEventListener("click", () => setShelfOpen(false));
  els.shelfBackdrop.addEventListener("click", () => setShelfOpen(false));

  if (els.mobileStoryTab) {
    els.mobileStoryTab.addEventListener("click", () => {
      setShelfOpen(false);
      setMobileMapOpen(false);
    });
  }

  if (els.mobileMapTab) {
    els.mobileMapTab.addEventListener("click", () => {
      setShelfOpen(false);
      setMobileMapOpen(!state.mobileMapOpen);
    });
  }

  els.toggleMapBtn.addEventListener("click", () => {
    if (isMobileLayout()) {
      setMobileMapOpen(!state.mobileMapOpen);
    } else {
      setDesktopMapHidden(!state.mapHiddenDesktop);
    }
  });

  els.hideMapBtn.addEventListener("click", () => {
    if (isMobileLayout()) {
      setMobileMapOpen(false);
    } else {
      setDesktopMapHidden(true);
    }
  });

  els.resetMapBtn.addEventListener("click", () => {
    if (!map) return;
    const ep = currentEpisode();
    setActiveHighlight(null, false);
    map.closePopup();
    map.flyTo(ep.map.center, ep.map.zoom, { duration: 0.75 });
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape" && state.shelfOpen) {
      setShelfOpen(false);
      return;
    }
    if (e.key === "[") {
      goToEpisode(state.episodeIndex - 1);
    } else if (e.key === "]") {
      goToEpisode(state.episodeIndex + 1);
    } else if (e.key === "m" || e.key === "M") {
      if (isMobileLayout()) {
        setMobileMapOpen(!state.mobileMapOpen);
      } else {
        setDesktopMapHidden(!state.mapHiddenDesktop);
      }
    }
  });

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", () => {
    if (map) map.invalidateSize();
  });

  window.addEventListener("munich:color-mode-changed", () => {
    if (!map) return;
    if (baseTileLayer) map.removeLayer(baseTileLayer);
    baseTileLayer = createBaseMapLayer().addTo(map);
    renderMapLayers(false);
  });

  window.addEventListener("munich:favorites-changed", () => {
    const active = currentEpisode();
    const accentColor = active.accentColor || "#2B6A6C";
    renderMapChips();
    highlightLayers.forEach((item) => {
      item.layer.setPopupContent(popupMarkup(item.data));
      if (item.data.type !== "area" && item.data.type !== "route" && item.layer.setIcon) {
        const fav = window.MunichFavorites && window.MunichFavorites.isFavorite(item.data.id);
        item.layer.setIcon(createPinIcon(accentColor, false, fav));
      }
    });
    if (window.MunichFavorites) {
      window.MunichFavorites.syncDomButtons(document);
    }
  });

  // =========================================================
  // INIT
  // =========================================================
  state.episodeIndex = readInitialEpisodeFromHash();
  renderShelf();
  renderStory();
  renderMapChips();
  syncHash();
  initMap();
  renderMapLayers(false);
  if (window.MunichFavorites) {
    window.MunichFavorites.load();
  }
})();
