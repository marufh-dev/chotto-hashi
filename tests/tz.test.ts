import { test } from "node:test";
import assert from "node:assert/strict";
import { wallTimeInTzToIso, wallTimeInTzToUtcMs } from "../lib/tz";

test("BD midnight unlock: Dhaka wall time -> UTC", () => {
  assert.equal(wallTimeInTzToIso("2026-12-25T00:00", "Asia/Dhaka"), "2026-12-24T18:00:00.000Z");
});

test("New York midnight winter (EST, UTC-5)", () => {
  assert.equal(wallTimeInTzToIso("2026-12-25T00:00", "America/New_York"), "2026-12-25T05:00:00.000Z");
});

test("New York midnight summer (EDT, UTC-4) DST-aware", () => {
  assert.equal(wallTimeInTzToIso("2026-07-01T00:00", "America/New_York"), "2026-07-01T04:00:00.000Z");
});

test("London summer (BST) vs winter (GMT)", () => {
  assert.equal(wallTimeInTzToIso("2026-07-01T00:00", "Europe/London"), "2026-06-30T23:00:00.000Z");
  assert.equal(wallTimeInTzToIso("2026-12-25T00:00", "Europe/London"), "2026-12-25T00:00:00.000Z");
});

test("invalid input/timezone -> NaN/empty", () => {
  assert.ok(Number.isNaN(wallTimeInTzToUtcMs("not-a-date", "Asia/Dhaka")));
  assert.equal(wallTimeInTzToIso("2026-12-25T00:00", "Mars/Olympus"), "");
});
