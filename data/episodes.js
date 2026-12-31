/**
 * MÜNCHEN Journal Episodes (`data/episodes.js`)
 *
 * Append-only list of episodes exploring everyday life in Munich.
 * See `EPISODE_GUIDE.md` before adding a new episode.
 */
window.MUNICH_EPISODES = [
  {
    id: "01-morning-along-the-isar",
    number: "01",
    date: "30 DEC 2026",
    aspect: "Water & Green Spaces",
    viertel: "Glockenbach · Isarvorstadt · Untergiesing",
    title: "Morning Along the Isar",
    accentColor: "#2B6A6C",
    lead: "Every city has a spine that explains how people actually live there. In Munich, it is not a grand avenue or a shopping street: it is the pale green ribbon of the Isar, where joggers, cyclists, dog walkers, and late-night conversation linger along white river pebbles.",
    summary: [
      { label: "Best Time", value: "08:00 to 10:30, any season" },
      { label: "Walk", value: "3.8 km, flat riverside gravel" },
      { label: "Budget", value: "€4 to €12 for coffee & Brezn" }
    ],
    hero: {
      image: "assets/images/01-isar-morning.jpg",
      caption: "Early sunlight over the gravel path and white pebble banks looking toward Reichenbachbrücke.",
      credit: "MORNING · ISARVORSTADT"
    },
    storyNote: {
      label: "Field Note",
      text: "You do not need a plan to enjoy the Isar. Pick any bridge, step down onto the gravel, and walk south until the city noise fades into water over stone."
    },
    sections: [
      {
        kicker: "Part I",
        heading: "Coffee at the Bridge Before the City Wakes Up",
        paragraphs: [
          "Start at Reichenbachbrücke while the tram bells still echo softly down Fraunhoferstraße. Just beside the bridge sits the tiny round Kiosk an der Reichenbachbrücke, a local fixture that stays open late into the summer nights and wakes up early enough to catch commuters on bicycles.",
          "Grab a hot coffee and a fresh Butterbrezn, then take two minutes to stand on the bridge itself. Looking south, the river widens from a tidy urban canal into a braided Alpine stream with gravel bars that shift slightly after every spring thaw."
        ],
        tip: {
          warn: false,
          text: "<strong>Good to know:</strong> Take U1 or U2 to Fraunhoferstraße, then walk three minutes east to the river. Bring a few euros in coins just in case."
        },
        placeIds: ["reichenbachbruecke-kiosk", "isar-south-walk"]
      },
      {
        kicker: "Part II",
        heading: "Down to the Pebbles at Flaucher",
        paragraphs: [
          "Following the west bank south past Wittelsbacherbrücke, the apartment facades pull back and chestnut trees close overhead. Within twenty minutes the gravel path feels less like a city park and more like the edge of the foothills.",
          "By the time you reach the Flaucher, the Isar splits into shallow turquoise channels and broad white stone islands. In July, half the neighborhood grills here until sunset; in crisp winter mornings, it is one of the quietest places in Munich to clear your head and listen to the current."
        ],
        tip: {
          warn: true,
          text: "<strong>Heads up:</strong> The Isar is cold and faster than it looks after heavy rain in the Alps. Stick to shallow eddies in summer and respect the wooden weir barriers."
        },
        placeIds: ["flaucher-pebbles", "zum-flaucher"]
      },
      {
        kicker: "Part III",
        heading: "Looping Back Through Gärtnerplatz",
        paragraphs: [
          "When your hands are ready to warm up again, cut back north through the side streets of Glockenbachviertel toward Gärtnerplatz. The circular flowerbeds in the middle of the square act like a neighborhood living room whenever the sun breaks through the clouds.",
          "From here it is an easy wander back to the U-Bahn, or a slow second coffee on one of the quieter side streets like Corneliusstraße or Reichenbachstraße."
        ],
        placeIds: ["gaertnerplatz-square"]
      }
    ],
    phrasesTitle: "Heard Along the River",
    phrases: [
      { de: "Grüß Gott, einmal eine Butterbrezn und einen Filterkaffee, bitte.", en: "Hello, one butter pretzel and a filter coffee, please." },
      { de: "Gehen wir noch ein Stück an der Isar entlang?", en: "Shall we walk a bit further along the Isar?" },
      { de: "Am Flaucher ist es heute richtig ruhig.", en: "It is really peaceful down at the Flaucher today." },
      { de: "Servus, bis bald!", en: "Bye, see you soon! (Warm, everyday Munich farewell)" }
    ],
    map: {
      center: [48.1225, 11.5685],
      zoom: 13,
      highlights: [
        {
          id: "reichenbachbruecke-kiosk",
          type: "building",
          name: "Kiosk an der Reichenbachbrücke",
          tag: "Riverside Kiosk · Coffee & Snacks",
          address: "Fraunhoferstraße 46, Isarvorstadt",
          viertel: "Isarvorstadt",
          googleMapsQuery: "Kiosk an der Reichenbachbrücke, München",
          note: "Beloved little circular kiosk right by the bridge. Ideal starting point for an Isar walk with coffee or a cold drink.",
          coords: [48.1292, 11.5782]
        },
        {
          id: "isar-south-walk",
          type: "route",
          dashed: true,
          name: "Reichenbachbrücke to Flaucher River Walk",
          tag: "3.8 km · 45 min · Flat Gravel",
          address: "Reichenbachbrücke → Flauchersteg",
          viertel: "Isarvorstadt",
          routeOrigin: "Reichenbachbrücke, München",
          routeDestination: "Flauchersteg, München",
          routeWaypoints: ["Wittelsbacherbrücke, München"],
          note: "An easy, car-free stroll following the west bank of the Isar from the lively Glockenbach edge down into the quiet gravel islands.",
          coords: [
            [48.1292, 11.5782],
            [48.1248, 11.5742],
            [48.1205, 11.5698],
            [48.1162, 11.5655],
            [48.1112, 11.5612],
            [48.1068, 11.5582]
          ]
        },
        {
          id: "flaucher-pebbles",
          type: "area",
          name: "Flaucher Pebble Banks",
          tag: "River Islands · Walking & Grilling",
          address: "Isarauen am Flaucher, Untergiesing",
          viertel: "Untergiesing",
          googleMapsQuery: "Flaucher, München",
          note: "Broad Alpine gravel bars and wooden footbridges where Munich feels miles away from traffic.",
          coords: [
            [48.1118, 11.5565],
            [48.1122, 11.5625],
            [48.1052, 11.5618],
            [48.1048, 11.5552]
          ]
        },
        {
          id: "zum-flaucher",
          type: "building",
          name: "Biergarten Zum Flaucher",
          tag: "Biergarten · Chestnut Trees",
          address: "Isarauen 8, Untergiesing",
          viertel: "Untergiesing",
          googleMapsQuery: "Zum Flaucher, Isarauen 8, München",
          website: "https://www.zum-flaucher.de/",
          note: "Classic shaded Biergarten tucked into the Flaucher trees. In traditional Munich style, you may bring your own Brotzeit to the self-service tables.",
          coords: [48.1064, 11.5579]
        },
        {
          id: "gaertnerplatz-square",
          type: "area",
          name: "Gärtnerplatz & Glockenbach",
          tag: "Neighborhood Square · Cafes",
          address: "Gärtnerplatz, Glockenbachviertel",
          viertel: "Glockenbachviertel",
          googleMapsQuery: "Gärtnerplatz, München",
          note: "A round, flower-ringed square anchored by the Staatstheater and surrounded by small cafes, bakeries, and friendly evening crowds.",
          coords: [
            [48.1327, 11.5746],
            [48.1329, 11.5776],
            [48.1307, 11.5778],
            [48.1305, 11.5748]
          ]
        }
      ]
    }
  },
  {
    id: "02-quiet-corners-of-maxvorstadt",
    number: "02",
    date: "31 DEC 2026",
    aspect: "Culture, Cinema & Third Places",
    viertel: "Maxvorstadt · Schwabing",
    title: "The Slow Afternoon in Maxvorstadt",
    accentColor: "#B85D3B",
    lead: "Between the university lecture halls and the museum lawns, Maxvorstadt moves at a softer rhythm than central Marienplatz. Spend an unhurried afternoon here and you will find vintage coffeehouses, independent bookshops, and small cinemas where films still feel like an event.",
    summary: [
      { label: "Best Time", value: "Weekday afternoon or Sunday" },
      { label: "Focus", value: "Art, books, coffee & OmU cinema" },
      { label: "Budget", value: "€1 Sunday museum + €10 to €18" }
    ],
    hero: {
      image: "assets/images/02-maxvorstadt-afternoon.jpg",
      caption: "Warm afternoon light along the classical facades, bookshop tables, and bistro chairs of Maxvorstadt.",
      credit: "AFTERNOON · MAXVORSTADT"
    },
    storyNote: {
      label: "Sunday Secret",
      text: "On Sundays, Munich's major state museums like the Alte Pinakothek and Pinakothek der Moderne cost just €1. It turns a grand art museum into a casual 45-minute drop-in."
    },
    sections: [
      {
        kicker: "Part I",
        heading: "One-Euro Paintings and a Wide Open Lawn",
        paragraphs: [
          "Begin at the Kunstareal around the Alte Pinakothek. Even if you only have an hour, dropping in on a Sunday for €1 takes away all the pressure to see every single gallery. Pick two rooms, sit on a wooden bench, and let one painting hold your attention.",
          "When you step back outside, the wide green lawns between the museums are full of students reading, sketching, or sharing a thermos. It is one of the easiest places in Munich to feel part of the city without needing to spend anything."
        ],
        tip: {
          warn: false,
          text: "<strong>Good to know:</strong> Most Munich state museums are closed on Mondays, so plan museum stops for Tuesday through Sunday."
        },
        placeIds: ["alte-pinakothek", "kunstareal-zone"]
      },
      {
        kicker: "Part II",
        heading: "A Vintage Cake Break and Neighborhood Bookshops",
        paragraphs: [
          "Walk a few blocks south to Café Jasmin on Steinheilstraße, where the 1950s pastel booths and brass lamps have barely changed in decades. Order a pot of tea or a Melange and linger over a slice of cake while the neighborhood drifts past the tall windows.",
          "From there, wander up Schellingstraße and Amalienstraße. These parallel streets are packed with independent bookshops, stationery stores, and second-hand finds, including Words' Worth Books for a strong English-language shelf."
        ],
        placeIds: ["cafe-jasmin", "words-worth-books", "maxvorstadt-stroll"]
      },
      {
        kicker: "Part III",
        heading: "Ending the Day Under a Small Cinema Marquee",
        paragraphs: [
          "Munich has a wonderfully loyal independent cinema culture, and many screenings run in original language with subtitles (OmU or OV). Theatiner Filmkunst near Odeonsplatz leans toward European arthouse and French classics, while Arena Filmtheater down in Glockenbach feels like a cozy neighborhood living room.",
          "Booking a late-afternoon screening turns an ordinary weekday or gray Sunday into a small ritual you will look forward to all week."
        ],
        tip: {
          warn: false,
          text: "<strong>Cinema shorthand:</strong> Look for <strong>OV</strong> (Original Version, no subtitles) or <strong>OmU</strong> (Original with German subtitles) on Munich cinema schedules."
        },
        placeIds: ["theatiner-filmkunst", "arena-filmtheater"]
      }
    ],
    phrasesTitle: "Useful Around Cafes & Cinemas",
    phrases: [
      { de: "Haben Sie noch ein Stück von dem Apfelkuchen?", en: "Do you still have a slice of the apple cake?" },
      { de: "Läuft der Film heute im Original mit Untertiteln?", en: "Is the film showing in the original language with subtitles today?" },
      { de: "Ich schaue mich erst mal nur um, danke.", en: "I am just browsing for now, thank you." },
      { de: "Stimmt so, schönen Abend noch!", en: "Keep the change, have a lovely evening!" }
    ],
    map: {
      center: [48.1468, 11.5735],
      zoom: 14,
      highlights: [
        {
          id: "alte-pinakothek",
          type: "building",
          name: "Alte Pinakothek",
          tag: "Museum · €1 on Sundays",
          address: "Barer Straße 27, Maxvorstadt",
          viertel: "Maxvorstadt",
          googleMapsQuery: "Alte Pinakothek, Barer Straße 27, München",
          website: "https://www.pinakothek.de/en/visit/alte-pinakothek",
          note: "One of the world's oldest public art galleries, framed by a welcoming lawn. Closed Mondays; €1 entry every Sunday.",
          coords: [48.1483, 11.5700]
        },
        {
          id: "kunstareal-zone",
          type: "area",
          name: "Kunstareal Museum Quarter",
          tag: "Lawns & Galleries · Maxvorstadt",
          address: "Barer Straße & Theresienstraße, Maxvorstadt",
          viertel: "Maxvorstadt",
          googleMapsQuery: "Kunstareal München",
          website: "https://kunstareal.de/en/",
          note: "Open, walkable museum district linking the Pinakotheken, Museum Brandhorst, and sunny reading lawns.",
          coords: [
            [48.1508, 11.5672],
            [48.1506, 11.5752],
            [48.1456, 11.5748],
            [48.1459, 11.5668]
          ]
        },
        {
          id: "cafe-jasmin",
          type: "building",
          name: "Café Jasmin",
          tag: "1950s Coffeehouse · Cake & Tea",
          address: "Steinheilstraße 20, Maxvorstadt",
          viertel: "Maxvorstadt",
          googleMapsQuery: "Café Jasmin, Steinheilstraße 20, München",
          website: "https://www.cafe-jasmin.com/",
          note: "Time-capsule 1950s living-room cafe with velvet booths, homemade cakes, and a calm neighborhood buzz.",
          coords: [48.1481, 11.5656]
        },
        {
          id: "words-worth-books",
          type: "building",
          name: "Words' Worth Books",
          tag: "English Bookshop · Independent",
          address: "Schellingstraße 3, Maxvorstadt",
          viertel: "Maxvorstadt",
          googleMapsQuery: "Words' Worth Books, Schellingstraße 3, München",
          website: "https://www.wordsworth.de/",
          note: "Warm, carefully curated English-language independent bookshop right near the university.",
          coords: [48.1514, 11.5794]
        },
        {
          id: "maxvorstadt-stroll",
          type: "route",
          dashed: true,
          name: "Museum Lawn to Schellingstraße Stroll",
          tag: "1.6 km · 22 min · Side Streets",
          address: "Café Jasmin → Alte Pinakothek → Schellingstraße",
          viertel: "Maxvorstadt",
          routeOrigin: "Café Jasmin, Steinheilstraße 20, München",
          routeDestination: "Words' Worth Books, Schellingstraße 3, München",
          routeWaypoints: ["Alte Pinakothek, München"],
          note: "A gentle diagonal walk linking coffee, paintings, and the bookshop row along Schellingstraße.",
          coords: [
            [48.1481, 11.5656],
            [48.1483, 11.5700],
            [48.1498, 11.5746],
            [48.1514, 11.5794]
          ]
        },
        {
          id: "theatiner-filmkunst",
          type: "building",
          name: "Theatiner Filmkunst",
          tag: "Arthouse Cinema · OmU & Classics",
          address: "Theatinerstraße 32, Altstadt",
          viertel: "Altstadt",
          googleMapsQuery: "Theatiner Filmkunst, Theatinerstraße 32, München",
          website: "https://www.theatiner-film.de/",
          note: "Single-screen cinema tucked inside a courtyard passage near Odeonsplatz with a thoughtful international program.",
          coords: [48.1407, 11.5758]
        },
        {
          id: "arena-filmtheater",
          type: "building",
          name: "Arena Filmtheater",
          tag: "Neighborhood Cinema · Cozy",
          address: "Hans-Sachs-Straße 7, Glockenbachviertel",
          viertel: "Glockenbachviertel",
          googleMapsQuery: "Arena Filmtheater, Hans-Sachs-Straße 7, München",
          website: "https://www.arena-kino.de/",
          note: "Intimate independent cinema in Glockenbach with regular OV/OmU screenings and a friendly little bar.",
          coords: [48.1304, 11.5709]
        }
      ]
    }
  }
];
