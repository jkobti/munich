/**
 * MÜNCHEN Browser-Local Saved Places (`favorites.js`)
 *
 * Persists saved Munich places in `localStorage` and broadcasts
 * `munich:favorites-changed` so story cards, map popups, legend chips,
 * and counters stay in sync across pages and browser tabs.
 */
(() => {
  const STORAGE_KEY = "muenchen_saved_places_v1";

  const DEFAULT_SAVED = [
    "reichenbachbruecke-kiosk",
    "flaucher-pebbles",
    "cafe-jasmin",
    "arena-filmtheater"
  ];

  const savedSet = new Set();
  let loaded = false;

  function readStored() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      }
      return DEFAULT_SAVED;
    } catch (_) {
      return DEFAULT_SAVED;
    }
  }

  function writeStored() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(savedSet))
      );
    } catch (_) {
      // Ignore storage quota or private-mode errors
    }
  }

  function setFromArray(ids, persist = true) {
    savedSet.clear();
    (ids || []).forEach((id) => {
      if (id) savedSet.add(String(id));
    });
    if (persist) {
      writeStored();
    }
  }

  function emitChange(changedId = null) {
    window.dispatchEvent(
      new CustomEvent("munich:favorites-changed", {
        detail: {
          changedId,
          favoriteIds: Array.from(savedSet),
          count: savedSet.size
        }
      })
    );
  }

  function load() {
    loaded = true;
    setFromArray(readStored(), true);
    emitChange(null);
    return Promise.resolve(Array.from(savedSet));
  }

  function toggle(placeId) {
    if (!placeId) return Promise.resolve(false);
    const id = String(placeId);
    const nextState = !savedSet.has(id);

    if (nextState) {
      savedSet.add(id);
    } else {
      savedSet.delete(id);
    }
    writeStored();
    emitChange(id);
    return Promise.resolve(nextState);
  }

  function setFavorite(placeId, isFav) {
    if (!placeId) return false;
    const id = String(placeId);
    if (isFav) {
      savedSet.add(id);
    } else {
      savedSet.delete(id);
    }
    writeStored();
    emitChange(id);
    return Boolean(isFav);
  }

  function bookmarkIconSvg(isSaved, size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${
      isSaved ? "currentColor" : "none"
    }" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
  }

  function syncDomButtons(root = document) {
    root.querySelectorAll("[data-fav-id]").forEach((btn) => {
      const id = btn.getAttribute("data-fav-id");
      const isFav = savedSet.has(id);
      btn.classList.toggle("is-fav", isFav);
      btn.setAttribute("aria-pressed", isFav ? "true" : "false");
      const mode = btn.getAttribute("data-fav-mode") || "icon";
      if (mode === "label") {
        btn.innerHTML = `${bookmarkIconSvg(isFav, 12)}<span>${
          isFav ? "Saved" : "Save"
        }</span>`;
      } else {
        btn.innerHTML = bookmarkIconSvg(isFav, 14);
        btn.setAttribute(
          "title",
          isFav ? "Remove from saved places" : "Save place"
        );
      }
    });

    document.querySelectorAll("[data-fav-count-badge]").forEach((badge) => {
      const count = savedSet.size;
      badge.textContent = count > 0 ? String(count) : "";
      badge.hidden = count === 0;
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav-id]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const id = btn.getAttribute("data-fav-id");
    toggle(id);
  });

  window.addEventListener("munich:favorites-changed", () => {
    syncDomButtons(document);
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    setFromArray(readStored(), false);
    emitChange(null);
  });

  window.MunichFavorites = {
    load,
    toggle,
    setFavorite,
    setFromArray,
    isFavorite: (id) => savedSet.has(String(id)),
    count: () => savedSet.size,
    isLoaded: () => loaded,
    bookmarkIconSvg,
    syncDomButtons
  };
})();
