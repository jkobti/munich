# MÜNCHEN Workspace Agent Rules

When working in this repository, follow these rules:

1. **Read `EPISODE_GUIDE.md` Before Creating Episodes**:
   - Before drafting or adding a new episode, read `EPISODE_GUIDE.md` in full and follow its storytelling structure, city-investigation angles, and data checklist.
   - Treat `data/episodes.js` as append-only for older episodes unless the user explicitly asks to edit an existing episode.

2. **Keep Place IDs and Munich Metadata Clean in `data/episodes.js`**:
   - Inspect existing episodes in `data/episodes.js` before picking venues or place IDs so you do not repeat topics or collide on `map.highlights[].id` slugs.
   - Keep `map.highlights[].id` slugs globally unique across episodes (unless intentionally referencing the exact same physical venue so saved status carries over).
   - Include `viertel` (Munich neighborhood), a clean named `googleMapsQuery` (or `routeOrigin` / `routeDestination` for routes), and a verified official `website` URL when the venue has one.

3. **Keep the Design Unified and Effortless**:
   - Do not create bespoke CSS theme blocks per episode. All episodes share the same warm, friendly storytelling design system in `styles.css`, with only a subtle `accentColor` per episode.

4. **Pure Static Architecture (GitHub Pages Ready)**:
   - Keep the site 100% static HTML, CSS, and vanilla JavaScript with no build step, backend server, or database.
   - Use relative paths for all assets and links so the site works on GitHub Pages at both root and project subpath URLs.
   - Saved places and custom map pins are stored per browser in `localStorage`.
