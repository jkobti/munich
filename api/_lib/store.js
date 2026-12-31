/**
 * Shared auth & private GitHub Gist storage helper for MÜNCHEN API routes.
 *
 * Environment variables (set in Vercel Project Settings):
 * - ALLOWED_USERS: Comma-separated list of usernames (e.g. "joseph,jkobti")
 * - GIST_ID: ID of the private GitHub Gist containing `munich-bookmarks.json`
 * - GITHUB_GIST_TOKEN: Fine-grained GitHub PAT with Gists (Read & Write) scope
 * - SESSION_SECRET: Optional secret for signing cookies (falls back to GITHUB_GIST_TOKEN)
 */
const crypto = require("crypto");

const COOKIE_NAME = "munich_user";
const GIST_FILENAME = "munich-bookmarks.json";

function getAllowedUsers() {
  const raw = process.env.ALLOWED_USERS || "joseph";
  return raw
    .split(",")
    .map((u) => u.trim().toLowerCase())
    .filter(Boolean);
}

function getSigningSecret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.GITHUB_GIST_TOKEN ||
    "munich-fallback-dev-secret"
  );
}

function isStorageConfigured() {
  return Boolean(process.env.GIST_ID && process.env.GITHUB_GIST_TOKEN);
}

function signUsername(username) {
  const normalized = String(username || "").trim().toLowerCase();
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(normalized)
    .digest("base64url");
  return `${normalized}.${sig}`;
}

function parseCookies(req) {
  const header = (req.headers && req.headers.cookie) || "";
  const map = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx < 0) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  });
  return map;
}

function getAuthenticatedUser(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes(".")) return null;

  const dotIdx = token.lastIndexOf(".");
  const username = token.slice(0, dotIdx).trim().toLowerCase();
  const providedSig = token.slice(dotIdx + 1);
  if (!username || !providedSig) return null;

  const expectedToken = signUsername(username);
  const expectedSig = expectedToken.slice(expectedToken.lastIndexOf(".") + 1);

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const allowed = getAllowedUsers();
  return allowed.includes(username) ? username : null;
}

function buildSessionCookie(req, username, clear = false) {
  const isHttps =
    (req.headers && req.headers["x-forwarded-proto"] === "https") ||
    process.env.VERCEL === "1";
  const parts = [
    `${COOKIE_NAME}=${clear ? "" : encodeURIComponent(signUsername(username))}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    clear ? "Max-Age=0" : "Max-Age=2592000"
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch (_) {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

async function readGistStore() {
  const gistId = process.env.GIST_ID;
  const token = process.env.GITHUB_GIST_TOKEN;
  if (!gistId || !token) {
    const err = new Error(
      "Gist storage is not configured. Set GIST_ID and GITHUB_GIST_TOKEN in Vercel environment variables."
    );
    err.statusCode = 503;
    throw err;
  }

  const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "muenchen-journal-app"
    },
    cache: "no-store"
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    const err = new Error(`Failed to read GitHub Gist (${resp.status}): ${text.slice(0, 160)}`);
    err.statusCode = 502;
    throw err;
  }

  const gist = await resp.json();
  const file =
    (gist.files && gist.files[GIST_FILENAME]) ||
    (gist.files && Object.values(gist.files)[0]);

  if (!file || !file.content) {
    return { version: 1, users: {} };
  }

  try {
    const parsed = JSON.parse(file.content);
    if (parsed && typeof parsed === "object" && parsed.users && typeof parsed.users === "object") {
      return parsed;
    }
  } catch (_) {
    // Fall back to empty store if JSON was malformed
  }
  return { version: 1, users: {} };
}

async function writeGistStore(store) {
  const gistId = process.env.GIST_ID;
  const token = process.env.GITHUB_GIST_TOKEN;
  if (!gistId || !token) {
    const err = new Error(
      "Gist storage is not configured. Set GIST_ID and GITHUB_GIST_TOKEN in Vercel environment variables."
    );
    err.statusCode = 503;
    throw err;
  }

  const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "muenchen-journal-app"
    },
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(store, null, 2)
        }
      }
    })
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    const err = new Error(`Failed to update GitHub Gist (${resp.status}): ${text.slice(0, 160)}`);
    err.statusCode = 502;
    throw err;
  }
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

module.exports = {
  getAllowedUsers,
  isStorageConfigured,
  getAuthenticatedUser,
  buildSessionCookie,
  readJsonBody,
  readGistStore,
  writeGistStore,
  sendJson
};
