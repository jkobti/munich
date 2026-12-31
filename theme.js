/**
 * MÜNCHEN Appearance Mode Manager (`theme.js`)
 *
 * Defaults to the cozy "evening" (dark) storytelling mode and lets readers
 * switch to sunlit "morning" (light) paper mode persistently across pages.
 */
(() => {
  const STORAGE_KEY = "muenchen_color_mode_v2";

  function readStoredMode() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {
      // Ignore storage errors
    }
    return "dark";
  }

  function applyMode(mode, persist = true) {
    const normalized = mode === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-color-mode", normalized);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage errors
      }
    }
    syncToggleButtons(normalized);
    window.dispatchEvent(
      new CustomEvent("munich:color-mode-changed", {
        detail: { mode: normalized }
      })
    );
    return normalized;
  }

  function getMode() {
    return document.documentElement.getAttribute("data-color-mode") === "light"
      ? "light"
      : "dark";
  }

  function toggle() {
    return applyMode(getMode() === "light" ? "dark" : "light", true);
  }

  function sunIcon() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`;
  }

  function moonIcon() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
  }

  function syncToggleButtons(mode = getMode()) {
    const isDark = mode === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute(
        "title",
        isDark ? "Switch to sunlit paper mode" : "Switch to cozy evening mode"
      );
      btn.innerHTML = `${isDark ? sunIcon() : moonIcon()}<span>${
        isDark ? "Morning" : "Evening"
      }</span>`;
    });
  }

  // Apply immediately before first paint
  const initialMode = readStoredMode();
  document.documentElement.setAttribute("data-color-mode", initialMode);

  document.addEventListener("DOMContentLoaded", () => {
    syncToggleButtons(getMode());
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-theme-toggle]");
      if (!btn) return;
      e.preventDefault();
      toggle();
    });
  });

  window.MunichTheme = {
    getMode,
    setMode: (mode) => applyMode(mode, true),
    toggle,
    syncToggleButtons,
    mapStyleUrl: (mode = getMode()) =>
      mode === "dark"
        ? "https://tiles.openfreemap.org/styles/dark"
        : "https://tiles.openfreemap.org/styles/positron"
  };
})();
