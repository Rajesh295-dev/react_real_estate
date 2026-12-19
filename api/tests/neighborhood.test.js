import test from "node:test";
import assert from "node:assert/strict";

import {
  validCoordinate,
  distanceMeters,
} from "../lib/neighborhood.js";

test("accepts valid geographic coordinates", () => {
  assert.equal(validCoordinate("39.78", 90), true);
  assert.equal(validCoordinate("-89.65", 180), true);
  assert.equal(validCoordinate(0, 90), true);
});

test("rejects invalid geographic coordinates", () => {
  for (const value of [
    null, undefined, "", " ", "abc",
    Infinity, NaN, [], {}, true, 91,
  ]) {
    assert.equal(validCoordinate(value, 90), false);
  }
});

test("distance to the same coordinate is zero", () => {
  assert.equal(distanceMeters(39, -89, 39, -89), 0);
});

test("calculates approximate geographic distance", () => {
  const distance = distanceMeters(0, 0, 0, 0.01);
  assert.ok(distance > 1100 && distance < 1120);
});

test("distance calculation is symmetric", () => {
  assert.equal(
    distanceMeters(39, -89, 40, -88),
    distanceMeters(40, -88, 39, -89)
  );
});

test("normalizes all six Geoapify amenity categories", async () => {
  const { normalizePlaces } = await import("../lib/neighborhood.js");

  const categories = [
    ["education.school", "education"],
    ["public_transport", "transportation"],
    ["catering.restaurant", "dining"],
    ["commercial.supermarket", "shopping"],
    ["healthcare.pharmacy", "healthcare"],
    ["leisure.park", "recreation"],
  ];

  const features = categories.map(([category], index) => ({
    properties: {
      place_id: `test-${index}`,
      name: `Test place ${index}`,
      categories: [category],
      lat: 39.7817,
      lon: -89.6501,
    },
  }));

  const result = normalizePlaces(features, 39.7817, -89.6501);

  assert.equal(result.length, 6);
  assert.deepEqual(
    result.map(p => p.category).sort(),
    categories.map(([, category]) => category).sort()
  );
});

test("rejects invalid, unsupported and out-of-radius places", async () => {
  const { normalizePlaces } = await import("../lib/neighborhood.js");

  const feature = (id, lat, lon, categories) => ({
    properties: {
      place_id: id,
      lat,
      lon,
      categories,
    },
  });

  const result = normalizePlaces([
    feature("invalid", 999, 0, ["education.school"]),
    feature("far", 40, -89, ["education.school"]),
    feature("unsupported", 39, -89, ["unknown"]),
    feature("valid", 39, -89, ["education.school"]),
  ], 39, -89);

  assert.equal(result.length, 1);
  assert.equal(result[0].id, "valid");
});

test("deduplicates places and limits each category", async () => {
  const { normalizePlaces } = await import("../lib/neighborhood.js");

  const features = Array.from({ length: 20 }, (_, index) => ({
    properties: {
      place_id: `place-${index}`,
      categories: ["catering.restaurant"],
      lat: 39 + index * 0.0001,
      lon: -89,
    },
  }));

  const result = normalizePlaces(
    [features[0], ...features], 39, -89
  );

  assert.equal(result.length, 15);
  assert.equal(new Set(result.map(p => p.id)).size, 15);

  for (let i = 1; i < result.length; i++) {
    assert.ok(result[i].distance >= result[i - 1].distance);
  }
});
