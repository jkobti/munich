/**
 * MÜNCHEN Place External Links Helper (`gmaps.js`)
 *
 * Resolves named Google Maps place search / walking direction URLs and official
 * venue websites for buildings, neighborhood areas, routes, and custom pins.
 */
(() => {
  function isCoordPair(pt) {
    return (
      Array.isArray(pt) &&
      pt.length === 2 &&
      typeof pt[0] === "number" &&
      typeof pt[1] === "number" &&
      Number.isFinite(pt[0]) &&
      Number.isFinite(pt[1])
    );
  }

  function formatPair(pt) {
    return `${Number(pt[0]).toFixed(6)},${Number(pt[1]).toFixed(6)}`;
  }

  function cleanPlaceText(str) {
    return String(str || "")
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/^near\s+/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildSearchUrl(query) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query
    )}`;
  }

  function buildUrl(place) {
    if (!place) return "";
    if (place.googleMapsUrl) return place.googleMapsUrl;

    const type = place.type || "building";
    const coords = place.coords;

    // 1. Named walking routes (origin -> destination with optional waypoints)
    if (type === "route") {
      if (place.routeOrigin && place.routeDestination) {
        const waypoints = Array.isArray(place.routeWaypoints)
          ? place.routeWaypoints
          : [];
        const wpParam = waypoints.length
          ? `&waypoints=${encodeURIComponent(waypoints.join("|"))}`
          : "";
        return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
          place.routeOrigin
        )}&destination=${encodeURIComponent(
          place.routeDestination
        )}${wpParam}&travelmode=walking`;
      }

      if (Array.isArray(coords)) {
        const valid = coords.filter(isCoordPair);
        if (valid.length >= 2) {
          const origin = formatPair(valid[0]);
          const destination = formatPair(valid[valid.length - 1]);
          const inner = valid.slice(1, -1);
          let waypointsParam = "";
          if (inner.length > 0) {
            const picked =
              inner.length <= 3
                ? inner
                : [
                    inner[Math.floor(inner.length * 0.25)],
                    inner[Math.floor(inner.length * 0.5)],
                    inner[Math.floor(inner.length * 0.75)]
                  ];
            waypointsParam = `&waypoints=${encodeURIComponent(
              picked.map(formatPair).join("|")
            )}`;
          }
          return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
            origin
          )}&destination=${encodeURIComponent(
            destination
          )}${waypointsParam}&travelmode=walking`;
        }
      }
    }

    // 2. Explicit named Google Maps query
    if (place.googleMapsQuery) {
      return buildSearchUrl(place.googleMapsQuery);
    }

    // 3. Fallback smart query for buildings, areas, and custom pins
    const cleanName = cleanPlaceText(place.name);
    const cleanAddress = cleanPlaceText(place.address);

    if (type === "area") {
      if (cleanAddress && !/[→↔]/.test(cleanAddress)) {
        return buildSearchUrl(`${cleanAddress}, München`);
      }
      if (place.viertel) {
        return buildSearchUrl(`${place.viertel}, München`);
      }
      if (Array.isArray(coords)) {
        const valid = coords.filter(isCoordPair);
        if (valid.length) {
          const avgLat =
            valid.reduce((sum, pt) => sum + Number(pt[0]), 0) / valid.length;
          const avgLng =
            valid.reduce((sum, pt) => sum + Number(pt[1]), 0) / valid.length;
          return buildSearchUrl(formatPair([avgLat, avgLng]));
        }
      }
    }

    if (place.source === "bookmark" && !cleanAddress && isCoordPair(coords)) {
      return buildSearchUrl(formatPair(coords));
    }

    if (cleanName && cleanAddress) {
      return buildSearchUrl(`${cleanName}, ${cleanAddress}, München`);
    }
    if (cleanName) {
      return buildSearchUrl(`${cleanName}, München`);
    }
    if (isCoordPair(coords)) {
      return buildSearchUrl(formatPair(coords));
    }
    return "";
  }

  function getWebsite(place) {
    if (!place) return "";
    const raw = String(place.website || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    return `https://${raw}`;
  }

  function pinIconSvg(size = 13) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"></path><circle cx="12" cy="11" r="2.2"></circle></svg>`;
  }

  function globeIconSvg(size = 13) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><path d="M2.5 12h19"></path><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19z"></path></svg>`;
  }

  window.MunichGoogleMaps = {
    buildUrl,
    getWebsite,
    pinIconSvg,
    globeIconSvg
  };
})();
