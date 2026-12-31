/**
 * Per-user bookmarks & custom pins endpoint (`GET` & `PUT /api/bookmarks`)
 *
 * - Public visitors (unauthenticated) get `{ authenticated: false, favorites: [], pins: [] }`.
 * - Signed-in users read & update their own isolated `{ favorites, pins }` entry
 *   inside the private GitHub Gist (`munich-bookmarks.json`).
 */
const {
  isStorageConfigured,
  getAuthenticatedUser,
  readJsonBody,
  readGistStore,
  writeGistStore,
  sendJson
} = require("./_lib/store");

function sanitizeFavorites(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const id = String(item || "").trim();
    if (id && id.length <= 120 && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

function sanitizePins(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && typeof p === "object" && p.id && p.name && Array.isArray(p.coords) && p.coords.length === 2)
    .slice(0, 200)
    .map((p) => ({
      id: String(p.id).slice(0, 120),
      episodeId: null,
      source: "bookmark",
      type: "building",
      dashed: true,
      name: String(p.name).slice(0, 160),
      tag: String(p.tag || "Personal pin").slice(0, 120),
      address: String(p.address || "").slice(0, 200),
      viertel: String(p.viertel || "").slice(0, 80),
      note: String(p.note || "").slice(0, 600),
      coords: [Number(p.coords[0]), Number(p.coords[1])],
      website: String(p.website || "").slice(0, 300),
      accentColor: String(p.accentColor || "#C86D3B").slice(0, 24),
      sortOrder: 9999
    }))
    .filter((p) => Number.isFinite(p.coords[0]) && Number.isFinite(p.coords[1]));
}

module.exports = async function handler(req, res) {
  const user = getAuthenticatedUser(req);

  if (req.method === "GET") {
    if (!user) {
      return sendJson(res, 200, {
        authenticated: false,
        user: null,
        storageConfigured: isStorageConfigured(),
        favorites: [],
        pins: []
      });
    }

    if (!isStorageConfigured()) {
      return sendJson(res, 200, {
        authenticated: true,
        user,
        storageConfigured: false,
        favorites: [],
        pins: []
      });
    }

    try {
      const store = await readGistStore();
      const record = (store.users && store.users[user]) || { favorites: [], pins: [] };
      return sendJson(res, 200, {
        authenticated: true,
        user,
        storageConfigured: true,
        favorites: sanitizeFavorites(record.favorites),
        pins: sanitizePins(record.pins)
      });
    } catch (err) {
      return sendJson(res, err.statusCode || 502, {
        error: err.message || "Could not load saved places."
      });
    }
  }

  if (req.method === "PUT") {
    if (!user) {
      return sendJson(res, 401, { error: "Please sign in to save bookmarks or pins." });
    }

    if (!isStorageConfigured()) {
      return sendJson(res, 503, {
        error: "Cloud storage is not configured yet (missing GIST_ID or GITHUB_GIST_TOKEN on Vercel)."
      });
    }

    const body = await readJsonBody(req);
    const hasFavorites = Array.isArray(body.favorites);
    const hasPins = Array.isArray(body.pins);

    try {
      const store = await readGistStore();
      if (!store.users || typeof store.users !== "object") {
        store.users = {};
      }
      const existing = store.users[user] || { favorites: [], pins: [] };
      const nextFavorites = hasFavorites
        ? sanitizeFavorites(body.favorites)
        : sanitizeFavorites(existing.favorites);
      const nextPins = hasPins
        ? sanitizePins(body.pins)
        : sanitizePins(existing.pins);

      store.version = 1;
      store.users[user] = {
        favorites: nextFavorites,
        pins: nextPins,
        updatedAt: new Date().toISOString()
      };

      await writeGistStore(store);

      return sendJson(res, 200, {
        ok: true,
        authenticated: true,
        user,
        favorites: nextFavorites,
        pins: nextPins
      });
    } catch (err) {
      return sendJson(res, err.statusCode || 502, {
        error: err.message || "Could not save changes to GitHub Gist."
      });
    }
  }

  res.setHeader("Allow", "GET, PUT");
  return sendJson(res, 405, { error: "Method not allowed" });
};
