const GEOAPIFY_URL = "https://api.geoapify.com/v2/places";
const RADIUS = 2000;
const CACHE_TTL = 30 * 60 * 1000;
const CACHE_LIMIT = 100;

const cache = new Map();
const pending = new Map();

let nextRequestAt = 0;

export function validCoordinate(value, limit) {
  return (
    (typeof value === "number" ||
      (typeof value === "string" && value.trim() !== "")) &&
    Number.isFinite(Number(value)) &&
    Math.abs(Number(value)) <= limit
  );
}

export function distanceMeters(lat1, lon1, lat2, lon2) {
  const radians = (value) => value * Math.PI / 180;

  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) *
    Math.cos(radians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return Math.round(
    6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, a)))
  );
}

const CATEGORY_MAP = {
  education: [
    "education.school",
    "education.college",
    "education.university",
  ],
  transportation: ["public_transport"],
  dining: ["catering.restaurant", "catering.cafe", "catering.fast_food"],
  shopping: ["commercial.supermarket", "commercial.convenience"],
  healthcare: ["healthcare"],
  recreation: ["leisure.park", "leisure.playground"],
};

function classify(categories) {
  if (!Array.isArray(categories)) return null;

  for (const [category, prefixes] of Object.entries(CATEGORY_MAP)) {
    if (categories.some((value) =>
      typeof value === "string" &&
      prefixes.some((prefix) =>
        value === prefix || value.startsWith(prefix + ".")
      )
    )) {
      return category;
    }
  }

  return null;
}

export function normalizePlaces(features, latitude, longitude) {
  const results = [];
  const seen = new Set();

  for (const feature of features) {
    const p = feature?.properties || {};
    const category = classify(p.categories);

    if (
      !category ||
      !validCoordinate(p.lat, 90) ||
      !validCoordinate(p.lon, 180)
    ) continue;

    const lat = Number(p.lat);
    const lon = Number(p.lon);

    const distance = distanceMeters(
      latitude, longitude, lat, lon
    );

    if (distance > RADIUS) continue;

    const id = p.place_id || `${category}-${lat}-${lon}`;

    if (seen.has(id)) continue;
    seen.add(id);

    results.push({
      id,
      name: typeof p.name === "string"
        ? p.name.slice(0, 160)
        : null,
      category,
      latitude: lat,
      longitude: lon,
      distance,
    });
  }

  results.sort((a, b) => a.distance - b.distance);

  const counts = {};

  return results.filter((item) => {
    counts[item.category] = (counts[item.category] || 0) + 1;
    return counts[item.category] <= 15;
  });
}

async function fetchNeighborhood(latitude, longitude) {
  const apiKey = process.env.GEOAPIFY_API_KEY;

  if (!apiKey) {
    throw new Error("Neighborhood provider not configured");
  }

  const url = new URL(GEOAPIFY_URL);

  url.search = new URLSearchParams({
    categories: Object.values(CATEGORY_MAP).flat().join(","),
    filter: `circle:${longitude},${latitude},${RADIUS}`,
    bias: `proximity:${longitude},${latitude}`,
    limit: "100",
    apiKey,
  }).toString();

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(
      `Neighborhood provider returned HTTP ${response.status}`
    );
  }

  if (!response.headers.get("content-type")?.includes("json")) {
    throw new Error("Invalid neighborhood response format");
  }

  const data = await response.json();

  if (!Array.isArray(data.features)) {
    throw new Error("Invalid neighborhood response");
  }

  return {
    source: "Geoapify / OpenStreetMap",
    radius: RADIUS,
    distanceType: "straight-line",
    places: normalizePlaces(data.features, latitude, longitude),
  };
}

export async function getNeighborhood(latitude, longitude) {
  const key = `${latitude},${longitude}`;
  const cached = cache.get(key);

  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  if (pending.has(key)) return pending.get(key);

  if (Date.now() < nextRequestAt || pending.size >= 2) {
    const error = new Error("Neighborhood service busy");
    error.status = 429;
    throw error;
  }

  nextRequestAt = Date.now() + 3000;

  const request = fetchNeighborhood(latitude, longitude)
    .then((data) => {
      if (cache.size >= CACHE_LIMIT) {
        cache.delete(cache.keys().next().value);
      }

      cache.set(key, {
        data,
        expires: Date.now() + CACHE_TTL,
      });

      return data;
    })
    .finally(() => pending.delete(key));

  pending.set(key, request);

  return request;
}
