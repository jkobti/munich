/**
 * Username-only authentication endpoint (`GET` & `POST /api/auth`)
 *
 * Allowed usernames are configured via the `ALLOWED_USERS` Vercel env var
 * (comma-separated, case-insensitive). Issues a signed `HttpOnly` cookie.
 */
const {
  getAllowedUsers,
  isStorageConfigured,
  getAuthenticatedUser,
  buildSessionCookie,
  readJsonBody,
  sendJson
} = require("./_lib/store");

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    const user = getAuthenticatedUser(req);
    return sendJson(res, 200, {
      authenticated: Boolean(user),
      user: user || null,
      storageConfigured: isStorageConfigured()
    });
  }

  if (req.method === "POST") {
    const body = await readJsonBody(req);

    if (body && body.action === "logout") {
      res.setHeader("Set-Cookie", buildSessionCookie(req, "", true));
      return sendJson(res, 200, {
        authenticated: false,
        user: null,
        storageConfigured: isStorageConfigured()
      });
    }

    const username = String((body && body.username) || "").trim().toLowerCase();
    if (!username) {
      return sendJson(res, 400, { error: "Please enter a username." });
    }

    const allowed = getAllowedUsers();
    if (!allowed.includes(username)) {
      return sendJson(res, 401, { error: "That username is not on the allowed list." });
    }

    res.setHeader("Set-Cookie", buildSessionCookie(req, username, false));
    return sendJson(res, 200, {
      authenticated: true,
      user: username,
      storageConfigured: isStorageConfigured()
    });
  }

  res.setHeader("Allow", "GET, POST");
  return sendJson(res, 405, { error: "Method not allowed" });
};
