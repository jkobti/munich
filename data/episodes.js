/**
 * MÜNCHEN Journal Episodes (`data/episodes.js`)
 *
 * Append-only list of episodes exploring Munich's communities, activities,
 * nightlife, and alternative life. See `EPISODE_GUIDE.md` before adding new ones.
 */
window.MUNICH_EPISODES = [
  {
    id: "01-containers-and-after-midnight",
    number: "01",
    date: "30 DEC 2026",
    aspect: "Nightlife & Alternative Life",
    viertel: "Schlachthofviertel · Sendling · Isarvorstadt",
    title: "Containers, Concrete & After Midnight",
    accentColor: "#C86D3B",
    lead: "People who only pass through Marienplatz assume Munich is all polished sandstone and early bedtimes. Walk ten minutes south to the old slaughterhouse tracks after dusk, and the city flips completely: graffiti-covered shipping containers, a ship perched on a railway bridge, sweaty indie clubs, and dancefloors that do not peak until 3 a.m.",
    summary: [
      { label: "Best Window", value: "Thursday to Saturday, 19:00 to late" },
      { label: "Route", value: "2.4 km night hop across 3 zones" },
      { label: "Budget", value: "€15 to €35 for drinks & club entry" }
    ],
    hero: {
      image: "assets/images/01-schlachthof-night.jpg",
      caption: "String lights over stacked shipping containers and painted train cars in Munich's Schlachthofviertel at dusk.",
      credit: "DUSK · SCHLACHTHOFVIERTEL"
    },
    storyNote: {
      label: "Nightlife Rule of Thumb",
      text: "Munich's alternative scene rarely announces itself on main streets. Look for old railway sidings, brick factory gates, and converted industrial yards."
    },
    sections: [
      {
        kicker: "Part I",
        heading: "Start on the Ship, Then Drift Into the Container Yard",
        paragraphs: [
          "Begin at dusk on Alte Utting, a retired Lake Ammersee passenger steamer somehow lifted onto an old railway bridge in Sendling. Grab a warm drink or street-food plate on the stern deck while DJs warm up and the whole bridge hums with bikes locking up below.",
          "Five minutes north sits Bahnwärter Thiel, the beating heart of Munich's DIY container culture. Stacked cargo boxes, retired U-Bahn cars, and painted tram wagons house artist studios by day and turn into a maze of outdoor fire barrels, live sets, and deep electronic club rooms once night settles in."
        ],
        tip: {
          warn: false,
          text: "<strong>Good to know:</strong> Take U3 or U6 to Poccistraße or Implerstraße. Both Alte Utting and Bahnwärter Thiel are free to enter during early evening hours, with club cover kicking in later at night."
        },
        placeIds: ["alte-utting", "bahnwaerter-thiel", "schlachthof-zone"]
      },
      {
        kicker: "Part II",
        heading: "The Neighborhood Club-Bar That Never Pretends",
        paragraphs: [
          "Just around the corner on Ruppertstraße sits Substanz, a no-nonsense Munich staple that bridges the gap between a lived-in neighborhood bar and a genuine underground venue. Depending on the night, you might walk into a loud indie or punk gig, a packed poetry slam, or a room full of locals arguing over football and records.",
          "This short stretch between Tumblingerstraße and Ruppertstraße is one of the easiest places in Munich to strike up a conversation without any velvet-rope pretension."
        ],
        placeIds: ["substanz-club", "schlachthof-night-walk"]
      },
      {
        kicker: "Part III",
        heading: "Crossing to the Island for Proper Sound",
        paragraphs: [
          "When you want to keep going past 2 a.m., follow the river north to Museumsinsel and step inside Blitz Music Club. Built inside the former Kongresshalle beside the Deutsches Museum, Blitz has one of the best-tuned sound systems in Germany and a strict no-photos sticker policy at the door.",
          "Phones stay in pockets, the lighting stays dark and hypnotic, and the crowd is there strictly for the music. It is the clearest proof that Munich's electronic community runs far deeper than its daytime reputation."
        ],
        tip: {
          warn: true,
          text: "<strong>Door etiquette:</strong> Arrive in small groups, know who is playing that night, and keep your phone away on the dancefloor. Door staff care about vibe and respect, not dress codes."
        },
        placeIds: ["blitz-music-club"]
      }
    ],
    phrasesTitle: "Munich Slang After Dark",
    phrases: [
      { de: "Gemma noch auf a Absackerl in die Boazn ums Eck?", en: "Shall we go for a nightcap at the dive bar around the corner? (Gemma = Gehen wir; Absackerl = nightcap; Boazn = gritty Munich dive bar)" },
      { de: "Um zwei war da noch tote Hose, aber danach ging es richtig ab.", en: "At two it was completely dead in there, and then it really kicked off (tote Hose = totally empty; abgehen = pop off)." },
      { de: "Mach dir keinen Kopf wegen der Tür, Hauptsache du tauchst nicht völlig verpeilt auf.", en: "Don't stress about the door, just don't show up totally spaced out (sich keinen Kopf machen = don't sweat it; verpeilt = out of it)." },
      { de: "Ich bin langsam durch für heute, ich hau ab.", en: "I'm pretty much wiped out for tonight, I'm taking off (durch sein = cooked/done; abhauen = head out casually)." }
    ],
    map: {
      center: [48.1245, 11.5640],
      zoom: 13,
      highlights: [
        {
          id: "alte-utting",
          type: "building",
          name: "Alte Utting",
          tag: "Bridge Ship Bar · Live Sets & Street Food",
          address: "Lagerhausstraße 15, Sendling",
          viertel: "Sendling",
          googleMapsQuery: "Alte Utting, Lagerhausstraße 15, München",
          website: "https://alte-utting.de/",
          note: "A retired lake steamer perched on a railway bridge, packed with food stalls, warm lights, and evening DJ sets.",
          coords: [48.1204, 11.5563]
        },
        {
          id: "bahnwaerter-thiel",
          type: "building",
          name: "Bahnwärter Thiel",
          tag: "Container Collective · Techno & Studios",
          address: "Tumblingerstraße 45, Schlachthofviertel",
          viertel: "Schlachthofviertel",
          googleMapsQuery: "Bahnwärter Thiel, Tumblingerstraße 45, München",
          website: "https://www.bahnwaerterthiel.de/",
          note: "Graffiti-covered shipping containers and old tram wagons forming Munich's signature alternative cultural yard and late-night club.",
          coords: [48.1219, 11.5535]
        },
        {
          id: "schlachthof-zone",
          type: "area",
          name: "Viehhofterrain & Schlachthofviertel",
          tag: "Alternative Hub · Murals & Containers",
          address: "Tumblingerstraße & Ruppertstraße, Schlachthofviertel",
          viertel: "Schlachthofviertel",
          googleMapsQuery: "Schlachthofviertel, München",
          note: "Former slaughterhouse grounds turned into Munich's loudest concentration of murals, DIY spaces, and unpolished nightlife.",
          coords: [
            [48.1258, 11.5515],
            [48.1255, 11.5582],
            [48.1196, 11.5580],
            [48.1199, 11.5512]
          ]
        },
        {
          id: "substanz-club",
          type: "building",
          name: "Substanz",
          tag: "Indie Club & Bar · Live Gigs & Slams",
          address: "Ruppertstraße 28, Schlachthofviertel",
          viertel: "Schlachthofviertel",
          googleMapsQuery: "Substanz, Ruppertstraße 28, München",
          website: "https://substanz-club.de/",
          note: "Gritty, friendly neighborhood club-bar hosting indie concerts, punk nights, poetry slams, and late conversations.",
          coords: [48.1246, 11.5553]
        },
        {
          id: "schlachthof-night-walk",
          type: "route",
          dashed: true,
          name: "Schlachthofviertel to Museumsinsel Night Hop",
          tag: "2.4 km · 30 min · Late-Night Walk",
          address: "Bahnwärter Thiel → Alte Utting → Substanz → Blitz",
          viertel: "Schlachthofviertel",
          routeOrigin: "Bahnwärter Thiel, München",
          routeDestination: "Blitz Music Club, Museumsinsel 1, München",
          routeWaypoints: ["Alte Utting, München", "Substanz, Ruppertstraße 28, München"],
          note: "A lively night route connecting Munich's container collective, bridge ship bar, indie corner, and island techno club.",
          coords: [
            [48.1219, 11.5535],
            [48.1204, 11.5563],
            [48.1246, 11.5553],
            [48.1282, 11.5680],
            [48.1309, 11.5844]
          ]
        },
        {
          id: "blitz-music-club",
          type: "building",
          name: "Blitz Music Club",
          tag: "Electronic Club · No-Photo Dancefloor",
          address: "Museumsinsel 1, Isarvorstadt",
          viertel: "Isarvorstadt",
          googleMapsQuery: "Blitz Music Club, Museumsinsel 1, München",
          website: "https://www.blitz.club/",
          note: "Serious electronic music institution on the Isar island with a custom Void sound system and a warm, music-first crowd.",
          coords: [48.1309, 11.5844]
        }
      ]
    }
  },
  {
    id: "02-where-munich-actually-meets",
    number: "02",
    date: "31 DEC 2026",
    aspect: "Communities, Activities & Social Rituals",
    viertel: "Werksviertel · Haidhausen · Obergiesing · Maxvorstadt",
    title: "Where Munich Actually Meets",
    accentColor: "#2B6A6C",
    lead: "Making friends in a new city rarely happens by sitting alone at a quiet cafe table. In Munich, the easiest way in is side-by-side: sharing chalk at a bouldering wall, building a shelf at an open woodshop, standing shoulder-to-shoulder at a neighborhood beer counter, or laughing through an English open-mic night.",
    summary: [
      { label: "Best Time", value: "Weeknights 18:00 to 22:30" },
      { label: "Energy", value: "Hands-on, welcoming & low-pressure" },
      { label: "Budget", value: "€5 to €16 per activity" }
    ],
    hero: {
      image: "assets/images/02-munich-communities.jpg",
      caption: "Open craft workshops, cyclists arriving at dusk, and a warm live-music courtyard where strangers become regulars.",
      credit: "EVENING · HAIDHAUSEN & WERKSVIERTEL"
    },
    storyNote: {
      label: "Community Secret",
      text: "Show up to the same workshop, bouldering wall, or open mic twice in a row. Munich opens up fast once people recognize your face doing something you genuinely enjoy."
    },
    sections: [
      {
        kicker: "Part I",
        heading: "Climb First, Talk Later in the Werksviertel",
        paragraphs: [
          "Behind Ostbahnhof, the former Pfanni potato-factory grounds have evolved into Werksviertel-Mitte, a dense creative playground of concert halls, food containers, rooftop sheep, and rehearsal spaces. Right in the middle of it sits Boulderwelt München Ost, one of the most reliably social rooms in the city.",
          "Bouldering removes every bit of small-talk awkwardness: you stare at the same tricky route as the person next to you, trade ideas on a foothold, and twenty minutes later you are grabbing a Spezi together at the cafe tables."
        ],
        tip: {
          warn: false,
          text: "<strong>Good to know:</strong> Rental shoes are available at the desk, and weekday evenings between 18:30 and 21:00 have the liveliest social energy."
        },
        placeIds: ["boulderwelt-ost", "werksviertel-mitte", "werksviertel-haidhausen-walk"]
      },
      {
        kicker: "Part II",
        heading: "Make Something Real at an Open Workshop",
        paragraphs: [
          "Cross under Ostbahnhof into Haidhausen and you will find HEi, the Haus der Eigenarbeit. For decades, this community workshop has opened its doors to anyone who wants to work with wood, metal, ceramics, textiles, or bicycle repairs without owning a garage full of tools.",
          "Master craftspeople walk the floor to help when you get stuck, and the long workbenches naturally turn solo projects into easy conversations with neighbors."
        ],
        placeIds: ["hei-muenchen"]
      },
      {
        kicker: "Part III",
        heading: "Standing Counters & Weekly Open Mics",
        paragraphs: [
          "To feel Munich's everyday neighborhood warmth, head to Giesinger Bräu's Stehausschank in Obergiesing, where regulars stand at wooden counters over freshly poured local beer and chat across every age group. There are no reserved white-tablecloth corners here, just a friendly local pulse.",
          "On nights when you want English-friendly creative energy, Lost Weekend on Schellingstraße packs its bookshop-cafe with stand-up comedy, poetry readings, acoustic open mics, and community meetups nearly every week."
        ],
        tip: {
          warn: false,
          text: "<strong>Check the calendar:</strong> Lost Weekend posts its weekly open mics, comedy nights, and film/book gatherings on its website and Instagram a few days ahead."
        },
        placeIds: ["giesinger-braeu-werk1", "lost-weekend"]
      }
    ],
    phrasesTitle: "Colloquial Munich & Street German",
    phrases: [
      { de: "An dem Zug beiß ich mir grad die Zähne aus, hast du da irgendeinen Kniff?", en: "I'm banging my head against this move right now, do you have any trick for it? (sich die Zähne ausbeißen = struggle hard; Kniff = clever knack)" },
      { de: "Rutschts ruhig a Stück zam, wir hocken uns kurz mit dazu, passt scho.", en: "Go ahead and scoot together a bit, we'll squeeze in for a minute, all good (rutschts zam = Bavarian plural for rutscht zusammen; passt scho = Munich's universal 'all good')." },
      { de: "Ich bastle da schon ewig dran rum, irgendwann platzt der Knoten schon.", en: "I've been tinkering away at this forever, eventually it'll click (dran rumbasteln = tinker with; der Knoten platzt = breakthrough moment)." },
      { de: "Schau ma mal, ob ich nächsten Donnerstag wieder am Start bin, Bock hätt ich auf jeden Fall.", en: "Let's see if I'm around again next Thursday, I'd definitely be down (Schau ma mal = Bavarian 'we'll see'; am Start sein = be there; Bock haben = be keen)." }
    ],
    map: {
      center: [48.1285, 11.5920],
      zoom: 13,
      highlights: [
        {
          id: "boulderwelt-ost",
          type: "building",
          name: "Boulderwelt München Ost",
          tag: "Bouldering Gym · Social & Beginner-Friendly",
          address: "Friedenstraße 22a, Berg am Laim",
          viertel: "Werksviertel",
          googleMapsQuery: "Boulderwelt München Ost, Friedenstraße 22a, München",
          website: "https://www.boulderwelt-muenchen-ost.de/",
          note: "Massive, welcoming bouldering hall in the Werksviertel with a lively cafe deck and constant route resets.",
          coords: [48.1243, 11.6064]
        },
        {
          id: "werksviertel-mitte",
          type: "area",
          name: "Werksviertel-Mitte",
          tag: "Creative District · Music, Food & Studios",
          address: "Atelierstraße, Berg am Laim",
          viertel: "Werksviertel",
          googleMapsQuery: "Werksviertel-Mitte, München",
          website: "https://www.werksviertel-mitte.de/",
          note: "Converted industrial quarter behind Ostbahnhof packed with concert venues, container bars, bouldering, and creative studios.",
          coords: [
            [48.1275, 11.6015],
            [48.1272, 11.6095],
            [48.1218, 11.6092],
            [48.1221, 11.6012]
          ]
        },
        {
          id: "werksviertel-haidhausen-walk",
          type: "route",
          dashed: true,
          name: "Werksviertel to HEi Workshop Walk",
          tag: "1.4 km · 18 min · Under Ostbahnhof",
          address: "Boulderwelt Ost → Ostbahnhof → HEi Haidhausen",
          viertel: "Haidhausen",
          routeOrigin: "Boulderwelt München Ost, Friedenstraße 22a, München",
          routeDestination: "HEi Haus der Eigenarbeit, Wörthstraße 42, München",
          routeWaypoints: ["Ostbahnhof, München"],
          note: "Quick walk from the industrial creative energy of Werksviertel straight into Haidhausen's community workshop.",
          coords: [
            [48.1243, 11.6064],
            [48.1271, 11.6042],
            [48.1280, 11.6010],
            [48.1292, 11.5955]
          ]
        },
        {
          id: "hei-muenchen",
          type: "building",
          name: "HEi (Haus der Eigenarbeit)",
          tag: "Open Makerspace · Wood, Clay & Metal",
          address: "Wörthstraße 42, Haidhausen",
          viertel: "Haidhausen",
          googleMapsQuery: "HEi Haus der Eigenarbeit, Wörthstraße 42, München",
          website: "https://www.hei-muenchen.de/",
          note: "Open public craft workshop where anyone can drop in to build furniture, throw pottery, sew, or fix things with expert help.",
          coords: [48.1292, 11.5955]
        },
        {
          id: "giesinger-braeu-werk1",
          type: "building",
          name: "Giesinger Bräu Werk 1",
          tag: "Neighborhood Brewery · Stehausschank",
          address: "Martin-Luther-Straße 2, Obergiesing",
          viertel: "Obergiesing",
          googleMapsQuery: "Giesinger Bräu, Martin-Luther-Straße 2, München",
          website: "https://www.giesinger-braeu.de/",
          note: "Munich's beloved local craft brewery with a lively standing counter and unpretentious Giesing neighborhood crowd.",
          coords: [48.1169, 11.5798]
        },
        {
          id: "lost-weekend",
          type: "building",
          name: "Lost Weekend",
          tag: "Community Cafe · Open Mics & Comedy",
          address: "Schellingstraße 3, Maxvorstadt",
          viertel: "Maxvorstadt",
          googleMapsQuery: "Lost Weekend, Schellingstraße 3, München",
          website: "https://www.lostweekend.de/",
          note: "Busy bookshop-cafe and evening cultural hub hosting English comedy, open mics, poetry nights, and creative meetups.",
          coords: [48.1513, 11.5795]
        }
      ]
    }
  }
];
