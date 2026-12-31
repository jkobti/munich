# MÜNCHEN: Episode Creation Guide

This guide is the standing brief for writing new episodes for **MÜNCHEN**, a friendly, storytelling-driven field journal about getting to know Munich one neighborhood, walk, and everyday ritual at a time.

## Core Principles

1. **Append Only for Past Episodes**
   - Append each new episode to the end of `window.MUNICH_EPISODES` in `data/episodes.js` with the next sequential `number` (`"03"`, `"04"`, and so on) and a unique `id` (`"03-your-slug"`).
   - Leave earlier episodes intact unless explicitly asked to revise them.

2. **Investigate a Fresh Aspect of Munich Every Time**
   - Read existing episodes in `data/episodes.js` first so every new episode explores a genuinely different layer of the city.
   - Rotate across aspects of real life in Munich rather than repeating generic tourist checklists:
     - **Neighborhoods (*Stadtviertel*)**: Haidhausen, Glockenbach, Au, Giesing, Neuhausen, Schwabing, Westend, Sendling, Bogenhausen, Maxvorstadt.
     - **Water & Green Spaces**: The Isar riverbanks, Englischer Garten, Westpark, Nymphenburg Canal, Olympiapark, and quiet pocket parks.
     - **Food, Markets & Everyday Rituals**: Weekly farmers markets (*Wochenmärkte*), neighborhood bakeries, Biergärten with self-brought *Brotzeit*, coffee roasters, and international grocers.
     - **Culture, Cinema & Third Places**: Independent cinemas, small galleries, public libraries, bookshops, and quiet spots to read or sketch.
     - **Architecture & Living History**: Hidden courtyards (*Innenhöfe*), postwar rebuilding, Jugendstil facades, industrial conversions, and neighborhood monuments.
     - **Movement & Day Trips**: City walking loops, Isar cycling routes, tram lines worth riding end-to-end, and S-Bahn or regional train escapes to the lakes (Starnberger See, Ammersee, Tegernsee) or Alpine foothills.
     - **Seasonal & Practical City Life**: Flea markets (*Hofflohmärkte*, Auer Dult), winter warm-up spots, summer river swims, and everyday local habits.

3. **Keep the Design Unified**
   - Every episode uses the same warm, readable storytelling layout in `styles.css`. You do **not** need to add custom CSS per episode.
   - Pick one harmonious `accentColor` from the Munich palette (or a muted earth/river tone that reads cleanly on warm paper):
     - Isar Teal: `#2B6A6C`
     - Terracotta Brick: `#B85D3B`
     - Meadow Sage: `#4A7456`
     - Warm Ochre: `#B67B2E`
     - Slate Blue: `#3D5A73`
     - Plum Fig: `#7A4458`

4. **Real, Verified Munich Details**
   - Use real Munich addresses, accurate `[lat, lng]` coordinates, realistic prices, and helpful timing tips (opening days, best time of day, seasonal notes).
   - Keep `map.highlights[].id` slugs globally unique across `data/episodes.js` (reuse an ID only when referring to the exact same physical venue).
   - Include `viertel` on every highlight, a clean named `googleMapsQuery` for buildings and areas (or `routeOrigin`, `routeDestination`, and optional `routeWaypoints` for routes), and a verified official `website` URL when the place has one. Never invent URLs.

## Storytelling Voice & Structure

- **Tone**: Warm, curious, conversational, and observant, like a thoughtful friend walking you through a corner of the city they just discovered.
- **Show, Don't Just List**: Open with a scene, a small detail, or a question about how the city works. Let the places emerge naturally from the story rather than reading like a directory.
- **Clear, Natural Prose**: Write in crisp, readable paragraphs. Avoid em dashes (`—`) and en dashes (`–`) in prose; use commas, colons, or shorter sentences instead.
- **Balanced Pacing**:
  - `lead`: 2 to 3 inviting sentences that set the mood and tell the reader what this episode explores.
  - `summary`: 3 quick-glance facts (for example: *Walk Time*, *Best Window*, *Vibe* or *Budget*).
  - `storyNote` (optional): A warm pull-quote or local rule of thumb that captures the heart of the episode.
  - `sections`: 3 to 4 narrative chapters, each with 2 to 3 paragraphs, an optional `tip` (`warn: true` for closures, cash-only quirks, or seasonal gotchas), and `placeIds` linking directly to the map.
  - `phrases`: 3 to 4 natural local German or Bavarian expressions tied to the episode's setting.

## Map Primitives (`map.highlights`)

| Type | Visual | Coordinate Format | Best Used For |
| :--- | :--- | :--- | :--- |
| `building` | Warm map pin | `[lat, lng]` | Cafes, markets, cinemas, parks entrances, Biergärten, shops, viewpoints. |
| `area` | Soft shaded polygon | `[[lat, lng], ...]` | Neighborhoods (*Viertel*), market squares, park lawns, courtyard zones. |
| `route` | Path with start & end markers | `[[lat, lng], ...]` | Walking loops, Isar paths, cycling stretches, tram explorations. Set `dashed: false` for solid lines. |

## Episode Data Template (`data/episodes.js`)

Append a new object to `window.MUNICH_EPISODES`:

```js
{
  id: "03-your-slug",
  number: "03",
  date: "02 JAN 2027",
  aspect: "Markets & Rituals",
  viertel: "Haidhausen · Au",
  title: "Short, Warm Story Title",
  accentColor: "#B85D3B",
  lead: "Two to three inviting sentences introducing the walk, neighborhood, or everyday ritual.",
  summary: [
    { label: "Best Time", value: "Saturday morning" },
    { label: "Pace", value: "2.5 hours, easy walk" },
    { label: "Budget", value: "€10 to €20" }
  ],
  hero: {
    image: "assets/images/03-hero.png", // optional: warm editorial illustration or photo
    caption: "Short caption grounding the scene.",
    credit: "MORNING · HAIDHAUSEN"
  },
  storyNote: {
    label: "Field Note",
    text: "One memorable local takeaway or quiet observation."
  },
  sections: [
    {
      kicker: "Part I",
      heading: "Chapter Heading",
      paragraphs: [
        "First narrative paragraph with concrete sensory details.",
        "Second paragraph connecting the place to daily life in Munich."
      ],
      tip: {
        warn: false,
        text: "<strong>Good to know:</strong> Practical timing, transit, or etiquette tip."
      },
      placeIds: ["place-slug-1", "place-slug-2"]
    }
  ],
  phrasesTitle: "Heard Along the Way",
  phrases: [
    { de: "Grüß Gott!", en: "Warm everyday Munich greeting when entering a shop or cafe." }
  ],
  map: {
    center: [48.1351, 11.5820],
    zoom: 13,
    highlights: [
      {
        id: "place-slug-1",
        type: "building",
        name: "Place Name",
        tag: "Bakery · Cash & Card",
        address: "Street 12, Haidhausen",
        viertel: "Haidhausen",
        googleMapsQuery: "Place Name, Street 12, München",
        website: "https://example.de/",
        note: "One to two friendly sentences shown on the story card and map popup.",
        coords: [48.1351, 11.5820]
      }
    ]
  }
}
```
