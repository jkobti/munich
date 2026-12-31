/**
 * MÜNCHEN Per-User Auth, Bookmarks & Custom Pins (`favorites.js`)
 *
 * - Public visitors can read all stories and browse the City Map without signing in.
 * - Allowed users (configured via `ALLOWED_USERS` on Vercel) sign in with username only.
 * - Saved places and custom pins persist per-user in a private GitHub Gist via `/api/bookmarks`.
 */
(() => {
  const savedSet = new Set();
  let customPins = [];
  let loaded = false;

  const auth = {
    authenticated: false,
    user: null,
    storageConfigured: true,
    apiAvailable: true
  };

  let modalEls = null;
  let toastTimer = null;

  function showToast(message, isError = false) {
    let toast = document.getElementById("munich-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "munich-toast";
      toast.className = "munich-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.toggle("is-error", isError);
    toast.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 3400);
  }

  function emitFavoritesChange(changedId = null) {
    window.dispatchEvent(
      new CustomEvent("munich:favorites-changed", {
        detail: {
          changedId,
          favoriteIds: Array.from(savedSet),
          pins: [...customPins],
          count: savedSet.size,
          authenticated: auth.authenticated,
          user: auth.user
        }
      })
    );
  }

  function emitAuthChange() {
    syncAuthButtons();
    window.dispatchEvent(
      new CustomEvent("munich:auth-changed", {
        detail: { ...auth }
      })
    );
  }

  function userIconSvg(size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
  }

  function syncAuthButtons() {
    document.querySelectorAll("[data-auth-btn]").forEach((btn) => {
      if (auth.authenticated && auth.user) {
        btn.classList.add("is-signed-in");
        btn.setAttribute("aria-label", `Account (${auth.user})`);
        btn.setAttribute("title", `Signed in as ${auth.user}`);
        btn.innerHTML = `${userIconSvg(15)}<span class="auth-status-dot" aria-hidden="true"></span>`;
      } else {
        btn.classList.remove("is-signed-in");
        btn.setAttribute("aria-label", "Sign in");
        btn.setAttribute("title", "Sign in to save places and drop pins");
        btn.innerHTML = userIconSvg(15);
      }
    });
  }

  function ensureAuthModal() {
    if (modalEls) return modalEls;

    const backdrop = document.createElement("div");
    backdrop.className = "auth-modal-backdrop";
    backdrop.id = "auth-modal-backdrop";
    backdrop.hidden = true;

    backdrop.innerHTML = `
      <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <div class="auth-modal-head">
          <h2 class="auth-modal-title" id="auth-modal-title">Sign in</h2>
          <button type="button" class="icon-close-btn" id="auth-modal-close" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form id="auth-login-form" class="auth-form">
          <p class="auth-modal-sub" id="auth-modal-sub">
            Enter your username to unlock your personal saved Munich spots and custom pins.
          </p>
          <label class="pin-field">
            <span>Username</span>
            <input
              type="text"
              id="auth-username-input"
              required
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              placeholder="Username"
            />
          </label>
          <div class="auth-error" id="auth-error" hidden></div>
          <div class="auth-actions">
            <button type="button" class="mini-btn" id="auth-cancel-btn">Cancel</button>
            <button type="submit" class="top-btn accent" id="auth-submit-btn">Continue</button>
          </div>
        </form>

        <div id="auth-account-view" class="auth-account-view" hidden>
          <p class="auth-modal-sub">
            Signed in as <strong id="auth-current-user"></strong>. Your saved places and custom pins sync automatically across devices.
          </p>
          <div class="auth-status-note" id="auth-storage-note" hidden></div>
          <div class="auth-actions">
            <button type="button" class="mini-btn" id="auth-close-account-btn">Done</button>
            <button type="button" class="popup-delete-btn" id="auth-logout-btn">Sign out</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    modalEls = {
      backdrop,
      title: backdrop.querySelector("#auth-modal-title"),
      sub: backdrop.querySelector("#auth-modal-sub"),
      closeBtn: backdrop.querySelector("#auth-modal-close"),
      loginForm: backdrop.querySelector("#auth-login-form"),
      usernameInput: backdrop.querySelector("#auth-username-input"),
      errorBox: backdrop.querySelector("#auth-error"),
      cancelBtn: backdrop.querySelector("#auth-cancel-btn"),
      submitBtn: backdrop.querySelector("#auth-submit-btn"),
      accountView: backdrop.querySelector("#auth-account-view"),
      currentUser: backdrop.querySelector("#auth-current-user"),
      storageNote: backdrop.querySelector("#auth-storage-note"),
      closeAccountBtn: backdrop.querySelector("#auth-close-account-btn"),
      logoutBtn: backdrop.querySelector("#auth-logout-btn")
    };

    const close = () => {
      modalEls.backdrop.hidden = true;
      modalEls.errorBox.hidden = true;
    };

    modalEls.closeBtn.addEventListener("click", close);
    modalEls.cancelBtn.addEventListener("click", close);
    modalEls.closeAccountBtn.addEventListener("click", close);
    modalEls.backdrop.addEventListener("click", (e) => {
      if (e.target === modalEls.backdrop) close();
    });

    modalEls.loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = modalEls.usernameInput.value.trim();
      if (!username) return;

      modalEls.submitBtn.disabled = true;
      modalEls.errorBox.hidden = true;
      try {
        const resp = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ username })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          modalEls.errorBox.textContent = data.error || "Sign-in failed.";
          modalEls.errorBox.hidden = false;
          return;
        }
        close();
        modalEls.usernameInput.value = "";
        await load();
        showToast(`Signed in as ${auth.user}`);
      } catch (_) {
        modalEls.errorBox.textContent =
          "Could not reach /api/auth. Sign-in works on the live Vercel deployment.";
        modalEls.errorBox.hidden = false;
      } finally {
        modalEls.submitBtn.disabled = false;
      }
    });

    modalEls.logoutBtn.addEventListener("click", async () => {
      modalEls.logoutBtn.disabled = true;
      try {
        await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ action: "logout" })
        });
      } catch (_) {
        // Ignore network error on logout
      } finally {
        modalEls.logoutBtn.disabled = false;
      }
      auth.authenticated = false;
      auth.user = null;
      savedSet.clear();
      customPins = [];
      close();
      emitAuthChange();
      emitFavoritesChange(null);
      showToast("Signed out");
    });

    return modalEls;
  }

  function openAuthModal(promptMessage = "") {
    const els = ensureAuthModal();
    els.errorBox.hidden = true;

    if (auth.authenticated && auth.user) {
      els.title.textContent = "Your Account";
      els.loginForm.hidden = true;
      els.accountView.hidden = false;
      els.currentUser.textContent = auth.user;
      if (!auth.storageConfigured) {
        els.storageNote.textContent =
          "Cloud Gist sync is almost ready: add GIST_ID and GITHUB_GIST_TOKEN in Vercel Environment Variables.";
        els.storageNote.hidden = false;
      } else {
        els.storageNote.hidden = true;
      }
    } else {
      els.title.textContent = "Sign in to save spots";
      els.sub.textContent =
        promptMessage ||
        "Enter your username to unlock your personal saved Munich spots and custom pins.";
      els.loginForm.hidden = false;
      els.accountView.hidden = true;
    }

    els.backdrop.hidden = false;
    if (!auth.authenticated) {
      setTimeout(() => els.usernameInput.focus(), 40);
    }
  }

  async function persistToCloud(changedId = null) {
    if (!auth.authenticated) return false;
    try {
      const resp = await fetch("/api/bookmarks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          favorites: Array.from(savedSet),
          pins: customPins
        })
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        showToast(data.error || "Could not save to cloud.", true);
        return false;
      }
      return true;
    } catch (_) {
      showToast("Network error while saving.", true);
      return false;
    }
  }

  async function load() {
    loaded = true;
    try {
      const resp = await fetch("/api/bookmarks", {
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!resp.ok) {
        auth.apiAvailable = false;
        auth.authenticated = false;
        auth.user = null;
        savedSet.clear();
        customPins = [];
      } else {
        const data = await resp.json();
        auth.apiAvailable = true;
        auth.authenticated = Boolean(data.authenticated);
        auth.user = data.user || null;
        auth.storageConfigured = data.storageConfigured !== false;
        savedSet.clear();
        (data.favorites || []).forEach((id) => {
          if (id) savedSet.add(String(id));
        });
        customPins = Array.isArray(data.pins) ? data.pins : [];
      }
    } catch (_) {
      auth.apiAvailable = false;
      auth.authenticated = false;
      auth.user = null;
      savedSet.clear();
      customPins = [];
    }

    emitAuthChange();
    emitFavoritesChange(null);
    return Array.from(savedSet);
  }

  async function toggle(placeId) {
    if (!placeId) return false;
    if (!auth.authenticated) {
      openAuthModal("Sign in with your username to save Munich places.");
      return false;
    }

    const id = String(placeId);
    const nextState = !savedSet.has(id);
    if (nextState) {
      savedSet.add(id);
    } else {
      savedSet.delete(id);
    }
    emitFavoritesChange(id);

    const ok = await persistToCloud(id);
    if (!ok) {
      // Revert optimistic update if cloud write failed
      if (nextState) savedSet.delete(id);
      else savedSet.add(id);
      emitFavoritesChange(id);
      return !nextState;
    }
    return nextState;
  }

  async function setFavorite(placeId, isFav) {
    if (!placeId || !auth.authenticated) return false;
    const id = String(placeId);
    if (isFav) savedSet.add(id);
    else savedSet.delete(id);
    emitFavoritesChange(id);
    await persistToCloud(id);
    return Boolean(isFav);
  }

  async function savePins(nextPins, alsoFavoriteId = null, removeFavoriteId = null) {
    if (!auth.authenticated) {
      openAuthModal("Sign in with your username to add or edit custom pins.");
      return false;
    }
    const prevPins = [...customPins];
    const prevFavs = new Set(savedSet);

    customPins = Array.isArray(nextPins) ? [...nextPins] : [];
    if (alsoFavoriteId) savedSet.add(String(alsoFavoriteId));
    if (removeFavoriteId) savedSet.delete(String(removeFavoriteId));

    emitFavoritesChange(null);
    const ok = await persistToCloud(null);
    if (!ok) {
      customPins = prevPins;
      savedSet.clear();
      prevFavs.forEach((id) => savedSet.add(id));
      emitFavoritesChange(null);
      return false;
    }
    return true;
  }

  function bookmarkIconSvg(isSaved, size = 14) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${
      isSaved ? "currentColor" : "none"
    }" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`;
  }

  function syncDomButtons(root = document) {
    root.querySelectorAll("[data-fav-id]").forEach((btn) => {
      const id = btn.getAttribute("data-fav-id");
      const isFav = auth.authenticated && savedSet.has(id);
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
          !auth.authenticated
            ? "Sign in to save places"
            : isFav
            ? "Remove from saved places"
            : "Save place"
        );
      }
    });

    document.querySelectorAll("[data-fav-count-badge]").forEach((badge) => {
      const count = auth.authenticated ? savedSet.size : 0;
      badge.textContent = count > 0 ? String(count) : "";
      badge.hidden = count === 0;
    });
  }

  document.addEventListener("click", (e) => {
    const authBtn = e.target.closest("[data-auth-btn]");
    if (authBtn) {
      e.preventDefault();
      openAuthModal();
      return;
    }

    const favBtn = e.target.closest("[data-fav-id]");
    if (!favBtn) return;
    e.preventDefault();
    e.stopPropagation();
    const id = favBtn.getAttribute("data-fav-id");
    toggle(id);
  });

  window.addEventListener("munich:favorites-changed", () => {
    syncDomButtons(document);
  });

  document.addEventListener("DOMContentLoaded", () => {
    syncAuthButtons();
  });

  window.MunichFavorites = {
    load,
    toggle,
    setFavorite,
    savePins,
    getPins: () => [...customPins],
    isAuthenticated: () => Boolean(auth.authenticated),
    getUser: () => auth.user,
    openAuthModal,
    isFavorite: (id) => auth.authenticated && savedSet.has(String(id)),
    count: () => (auth.authenticated ? savedSet.size : 0),
    isLoaded: () => loaded,
    bookmarkIconSvg,
    syncDomButtons
  };
})();
